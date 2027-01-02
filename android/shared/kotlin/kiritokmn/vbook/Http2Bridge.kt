package kiritokmn.vbook

import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.io.OutputStream
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import java.net.URI
import java.security.SecureRandom
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors

/**
 * 0.0.5 — loopback HTTP/1.1 -> HTTP/2 bridge for streams whose CDN refuses HTTP/1.1 (NguonC: every segment answers
 * 403 "you have been blocked" to HTTP/1.1, 200 to HTTP/2 with the same headers). The players of Aniyomi / Nekoyomi
 * (mpv + ffmpeg) only speak HTTP/1.1, so a stream flagged `http2` by its source is played through
 * http://127.0.0.1:<port>/<token>/... and fetched upstream with the app's OkHttp client (HTTP/2 via ALPN).
 *
 * It is not an anti-bot bypass: the upstream request carries exactly the headers the source returned.
 * The server only listens on the loopback interface and only serves URLs reachable from a registered stream token.
 * This file has no Android / OkHttp dependency (the caller supplies [Fetcher]) so it can be tested on a plain JVM.
 */
object Http2Bridge {
    class Upstream(val code: Int, val headers: Map<String, String>, val body: InputStream?, val url: String? = null, val close: () -> Unit)
    fun interface Fetcher { fun open(url: String, headers: Map<String, String>): Upstream }

    /** [cut]: take spliced-in adverts out of playlists. [direct]: only playlists pass here, segments are fetched by the player itself. */
    private class Entry(val url: String, val headers: Map<String, String>, val fetcher: Fetcher, val cut: Boolean, val direct: Boolean, val find: (() -> String?)? = null) { var found: String? = null }

    private val entries = ConcurrentHashMap<String, Entry>()
    private val order = ArrayList<String>()
    private val pool = Executors.newCachedThreadPool { r -> Thread(r, "kmn-h2-bridge").apply { isDaemon = true } }
    private val random = SecureRandom()
    @Volatile private var server: ServerSocket? = null

    fun register(url: String, headers: Map<String, String>, fetcher: Fetcher): String = register(url, headers, false, false, fetcher)

    /** Registers a stream and returns the loopback URL to hand to the player. */
    @Synchronized
    fun register(url: String, headers: Map<String, String>, cut: Boolean, direct: Boolean, fetcher: Fetcher): String {
        val playlist = url.startsWith("data:") || isPlaylistUrl(url)
        // The registered URL itself is addressed as ROOT ("0", never a valid hex string), not hex-encoded into the path:
        // NguonC hands the whole playlist of a film as a data: URI (~1500 segments, ~300 KB), which as hex would make a
        // ~600 KB request line that no player sends and readHead() refuses.
        return add(Entry(url, headers, fetcher, cut, direct)) + (if (playlist) "p/$ROOT.m3u8" else "s/$ROOT" + extOf(url))
    }

    /** 0.1.8: an address whose stream is looked for only when the player (or the downloader) opens it. [find] gives the real address, or null. */
    @Synchronized
    fun later(find: () -> String?): String = add(Entry("", emptyMap(), { _, _ -> throw IllegalStateException() }, false, false, find)) + "w/$ROOT.m3u8"

    private fun add(entry: Entry): String {
        val s = server?.takeIf { !it.isClosed } ?: ServerSocket(0, 50, InetAddress.getByName("127.0.0.1")).also { ss ->
            server = ss
            Thread({ acceptLoop(ss) }, "kmn-h2-bridge-accept").apply { isDaemon = true }.start()
        }
        val token = ByteArray(12).also { random.nextBytes(it) }.joinToString("") { "%02x".format(it) }
        entries[token] = entry
        order.add(token)
        while (order.size > 64) entries.remove(order.removeAt(0))
        return "http://127.0.0.1:${s.localPort}/$token/"
    }

    private const val ROOT = "0"

    private fun acceptLoop(ss: ServerSocket) {
        while (!ss.isClosed) {
            val c = try { ss.accept() } catch (e: Exception) { break }
            pool.execute { try { c.use { handle(it) } } catch (e: Exception) { /* player closed the connection */ } }
        }
    }

    private fun handle(sock: Socket) {
        sock.soTimeout = 30000
        val inp = sock.getInputStream()
        val out = sock.getOutputStream()
        val head = readHead(inp) ?: return
        val lines = head.split("\r\n")
        val rl = lines[0].split(" ")
        if (rl.size < 2 || (rl[0] != "GET" && rl[0] != "HEAD")) return simple(out, 405, "Method Not Allowed")
        var range: String? = null
        for (l in lines.drop(1)) { val i = l.indexOf(':'); if (i > 0 && l.substring(0, i).equals("Range", true)) range = l.substring(i + 1).trim() }
        // path = /<token>/<p|s>/<hex(url) | ROOT>.<ext>
        val parts = rl[1].substringBefore('?').trim('/').split("/")
        val e = if (parts.size == 3) entries[parts[0]] else null
        val key = parts.getOrNull(2)?.substringBefore('.')
        val target = if (e == null || key == null) null else if (key == ROOT) e.url else unhex(key)
        if (e == null || target == null) return simple(out, 404, "Not Found")
        val self = "http://127.0.0.1:${sock.localPort}/${parts[0]}/"
        if (e.find != null) {
            // players connect more than once: the page is opened for the first one, the others wait for its answer
            val to = synchronized(e) { e.found ?: try { e.find.invoke() } catch (ex: Exception) { null }.also { e.found = it } }
            return if (to == null) simple(out, 404, "No film on the page") else redirect(out, to)
        }
        try {
            if (parts[1] == "p") servePlaylist(out, e, target, self, rl[0] == "HEAD") else serveMedia(out, e, target, range, rl[0] == "HEAD", self)
        } catch (ex: java.net.SocketException) {
            throw ex
        } catch (ex: Exception) {
            simple(out, 502, "Bad Gateway: " + (ex.message ?: ex.javaClass.simpleName))
        }
    }

    private fun servePlaylist(out: OutputStream, e: Entry, target: String, self: String, headOnly: Boolean) {
        val text: String
        val base: String?
        if (target.startsWith("data:")) {
            val comma = target.indexOf(',')
            val payload = target.substring(comma + 1)
            text = if (target.substring(0, comma).contains(";base64", true)) String(unbase64(payload), Charsets.UTF_8) else java.net.URLDecoder.decode(payload, "UTF-8")
            base = null
        } else {
            val up = try { e.fetcher.open(target, e.headers) } catch (ex: java.io.IOException) { if (e.direct) return redirect(out, target) else throw ex }
            try {
                if (up.code != 200 && up.code != 206) return if (e.direct) redirect(out, target) else simple(out, up.code, "Upstream")
                text = String(up.body?.readBytes() ?: ByteArray(0), Charsets.UTF_8)
            } finally { up.close() }
            base = up.url ?: target
        }
        // not a playlist after all: the player may know better
        if (e.direct && !text.trimStart('\uFEFF', ' ', '\r', '\n').startsWith("#EXTM3U")) return redirect(out, target)
        writePlaylist(out, rewritePlaylist(if (e.cut) cutAds(text, base) else text, base, self, e.direct), headOnly)
    }

    private fun redirect(out: OutputStream, url: String) {
        out.write("HTTP/1.1 302 Found\r\nLocation: $url\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".toByteArray(Charsets.ISO_8859_1))
        out.flush()
    }

    private val AD_WORD = Regex("adjump|/ads?/|[/_-]ads?[_-]|quangcao|qc_|advert|/promo/|doubleclick", RegexOption.IGNORE_CASE)

    /**
     * 0.1.8: public film directories (KKPhim, AnimeAPI…) splice adverts into the film's playlist, between #EXT-X-DISCONTINUITY tags: same
     * host, another folder. Takes out the blocks that come from another folder than most of the film (or say "ad") and are short. A live
     * list, or a list where that would leave nothing, is returned as it is. A folder inside the film's own one (KKPhim: convertvN/, near minute 3)
     * is the film itself with a line of text burnt in: its clock runs on across the block, so cutting it would lose 23-27 s of the film.
     */
    internal fun cutAds(text: String, base: String?): String {
        if (!text.contains("#EXT-X-DISCONTINUITY") || !text.contains("#EXT-X-ENDLIST") || text.contains("#EXT-X-STREAM-INF")) return text
        class Block { val lines = ArrayList<String>(); val dirs = ArrayList<String>(); val urls = ArrayList<String>(); var time = 0.0 }
        val head = ArrayList<String>()
        val blocks = arrayListOf(Block())
        var wait = ArrayList<String>()
        var started = false
        var time = 0.0
        val digits = Regex("\\d+")
        for (raw in text.split("\n")) {
            val l = raw.trim()
            when {
                l.isEmpty() -> {}
                l == "#EXT-X-DISCONTINUITY" -> { started = true; if (blocks.last().urls.isNotEmpty()) blocks.add(Block()) }
                l.startsWith("#EXTINF") -> { started = true; time = l.substring(8).substringBefore(',').trim().toDoubleOrNull() ?: 0.0; wait.add(l) }
                l.startsWith("#") -> if (started || l.startsWith("#EXT-X-KEY") || l.startsWith("#EXT-X-MAP")) wait.add(l) else head.add(l)
                else -> blocks.last().let {
                    val abs = resolve(base, l) ?: l
                    it.lines.addAll(wait); it.lines.add(l); it.urls.add(abs); it.dirs.add(pathOf(abs).substringBeforeLast('/').replace(digits, "#")); it.time += time
                    wait = ArrayList(); time = 0.0
                }
            }
        }
        val full = blocks.filter { it.urls.isNotEmpty() }
        val total = full.sumOf { it.time }
        val share = HashMap<String, Double>()
        for (b in full) for (d in b.dirs) share[d] = (share[d] ?: 0.0) + b.time / b.dirs.size
        val main = share.entries.maxByOrNull { it.value }?.key
        val keep = full.filterNot { b -> b.urls.all { AD_WORD.containsMatchIn(it) } || (b.dirs.all { it != main && !it.startsWith("$main/") } && b.time <= 120 && b.time < total * 0.25) }
        if (keep.isEmpty() || keep.size == full.size) return text
        val out = ArrayList(head)
        for ((i, b) in keep.withIndex()) { if (i > 0) out.add("#EXT-X-DISCONTINUITY"); out.addAll(b.lines) }
        out.addAll(wait)
        return out.joinToString("\n")
    }

    private fun writePlaylist(out: OutputStream, text: String, headOnly: Boolean) {
        val body = text.toByteArray(Charsets.UTF_8)
        out.write(("HTTP/1.1 200 OK\r\nContent-Type: application/vnd.apple.mpegurl\r\nContent-Length: ${body.size}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n").toByteArray(Charsets.ISO_8859_1))
        if (!headOnly) out.write(body)
        out.flush()
    }

    /** Points every URI of an HLS playlist (variants, segments, keys, init sections, renditions) back at the bridge. */
    internal fun rewritePlaylist(text: String, base: String?, self: String, direct: Boolean = false): String {
        val attr = Regex("URI=\"([^\"]+)\"")
        val master = text.contains("#EXT-X-STREAM-INF")
        val mp4 = text.contains("#EXT-X-MAP") // ffmpeg >= 7.1 compares the extension with what it finds inside
        fun ext(u: String) = if (mp4 && extOf(u) == ".ts") ".m4s" else null
        return text.split("\n").joinToString("\n") { raw ->
            val line = raw.trimEnd('\r')
            when {
                line.isBlank() -> line
                line.startsWith("#") -> attr.replace(line) { m ->
                    val abs = resolve(base, m.groupValues[1])
                    val pl = line.startsWith("#EXT-X-MEDIA") || line.startsWith("#EXT-X-I-FRAME-STREAM-INF")
                    if (abs == null) m.value else if (direct && !pl) "URI=\"$abs\"" else "URI=\"" + local(self, abs, pl, if (line.startsWith("#EXT-X-KEY") || line.startsWith("#EXT-X-SESSION-KEY")) ".key" else ext(abs)) + "\""
                }
                else -> resolve(base, line.trim())?.let { val pl = master || isPlaylistUrl(it); if (direct && !pl) it else local(self, it, pl, ext(it)) } ?: line
            }
        }
    }

    private fun local(self: String, abs: String, playlist: Boolean, ext: String?): String =
        self + (if (playlist) "p/" else "s/") + hex(abs) + (if (playlist) ".m3u8" else ext ?: extOf(abs))

    private fun serveMedia(out: OutputStream, e: Entry, target: String, range: String?, headOnly: Boolean, self: String) {
        // 0.1.4: some CDNs (vsmov) glue a small real PNG in front of every segment (MPEG-TS, 0.1.8: also MP4). ffmpeg then probes the segment as a
        // picture and drops it, so the player jumps to the end. The leading picture is cut off here; nothing is decrypted.
        val from = if (range == null) 0L else Regex("^bytes=(\\d+)-$").find(range)?.groupValues?.get(1)?.toLongOrNull() ?: -1L
        val known = padded.containsKey(target)
        val up = e.fetcher.open(target, if (range == null || from == 0L || known) e.headers else e.headers + ("Range" to range))
        try {
            if (up.code == 200 && up.body != null && from >= 0 && (from == 0L || known)) {
                val head = readUpTo(up.body, HEAD)
                // a playlist whose address has no .m3u8 (Anime47: /file/<hex>)
                if (from == 0L && String(head, 0, minOf(head.size, 16), Charsets.ISO_8859_1).trimStart('\uFEFF', '\u00EF', '\u00BB', '\u00BF').startsWith("#EXTM3U")) {
                    val text = String(head + up.body.readBytes(), Charsets.UTF_8)
                    return writePlaylist(out, rewritePlaylist(if (e.cut) cutAds(text, up.url ?: target) else text, up.url ?: target, self, e.direct), headOnly)
                }
                val film = mediaInPng(head)
                if (film != null) {
                    padded[target] = true
                    return serveStripped(out, up, head, film.first, film.second, from, headOnly)
                }
                return serveWhole(out, up, head, headOnly)
            }
            val sb = StringBuilder("HTTP/1.1 ").append(up.code).append(if (up.code == 206) " Partial Content" else if (up.code == 200) " OK" else " Upstream").append("\r\n")
            // The CDN labels MPEG-TS segments as image/png; ffmpeg does not care, but never forward a wrong length/encoding.
            for ((k, v) in up.headers) {
                val n = k.lowercase()
                if (n == "content-length" || n == "content-range" || n == "accept-ranges" || n == "last-modified" || n == "etag") sb.append(k).append(": ").append(v).append("\r\n")
                if (n == "content-type") sb.append("Content-Type: ").append(if (v.startsWith("image/") || v.startsWith("text/")) "application/octet-stream" else v).append("\r\n")
            }
            sb.append("Connection: close\r\n\r\n")
            out.write(sb.toString().toByteArray(Charsets.ISO_8859_1))
            val body = up.body
            if (!headOnly && body != null) {
                val buf = ByteArray(64 * 1024)
                while (true) { val n = body.read(buf); if (n < 0) break; out.write(buf, 0, n) }
            }
            out.flush()
        } finally { up.close() }
    }

    private const val HEAD = 64 * 1024
    private val padded = ConcurrentHashMap<String, Boolean>()

    private fun readUpTo(inp: InputStream, max: Int): ByteArray {
        val buf = ByteArray(max)
        var n = 0
        while (n < max) { val r = inp.read(buf, n, max - n); if (r < 0) break; n += r }
        return buf.copyOf(n)
    }

    /**
     * Where the film sits when [b] starts with a PNG picture: (offset, length), length -1 = up to the end. Either the MPEG-TS packets
     * glued behind the picture, or (0.1.8) MP4 boxes: behind its last chunk, or as the data of one of its chunks (Film4K, chunk "raWa";
     * the chunk's checksum and the picture's end follow the film and must not reach the player). Null: no picture, or only a picture.
     */
    internal fun mediaInPng(b: ByteArray): Pair<Int, Long>? {
        val png = intArrayOf(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)
        if (b.size < 8 || png.indices.any { (b[it].toInt() and 0xff) != png[it] }) return null
        for (i in 8 until b.size - 3 * 188) if ((0..3).all { b[i + it * 188].toInt() == 0x47 }) return Pair(i, -1L)
        var at = 8
        while (at + 8 <= b.size) {
            val len = (0..3).fold(0L) { n, k -> (n shl 8) or (b[at + k].toLong() and 0xff) }
            if (len >= 8 && isMp4Box(b, at + 8)) return Pair(at + 8, len)
            val next = at + 12 + len
            val end = String(b, at + 4, 4, Charsets.ISO_8859_1) == "IEND"
            if (next > b.size) return null
            at = next.toInt()
            if (end) return if (isMp4Box(b, at)) Pair(at, -1L) else null
        }
        return null
    }

    private fun isMp4Box(b: ByteArray, at: Int): Boolean = at + 8 <= b.size && String(b, at + 4, 4, Charsets.ISO_8859_1) in MP4_BOXES
    private val MP4_BOXES = setOf("ftyp", "styp", "sidx", "moof", "moov", "emsg", "prft")

    private fun serveWhole(out: OutputStream, up: Upstream, head: ByteArray, headOnly: Boolean) {
        val type = up.headers.entries.firstOrNull { it.key.equals("Content-Type", true) }?.value ?: "application/octet-stream"
        val len = up.headers.entries.firstOrNull { it.key.equals("Content-Length", true) }?.value?.toLongOrNull()
        val h = "HTTP/1.1 200 OK\r\nContent-Type: " + (if (type.startsWith("image/") || type.startsWith("text/")) "application/octet-stream" else type) +
            (if (len != null) "\r\nContent-Length: $len" else "") + "\r\nConnection: close\r\n\r\n"
        out.write(h.toByteArray(Charsets.ISO_8859_1))
        if (!headOnly) { out.write(head); up.body?.copyTo(out, 64 * 1024) }
        out.flush()
    }

    private fun serveStripped(out: OutputStream, up: Upstream, head: ByteArray, skip: Int, size: Long, from: Long, headOnly: Boolean) {
        val all = if (size >= 0) size else up.headers.entries.firstOrNull { it.key.equals("Content-Length", true) }?.value?.toLongOrNull()?.minus(skip)
        val sb = StringBuilder(if (from > 0 && all != null) "HTTP/1.1 206 Partial Content\r\nContent-Range: bytes $from-${all - 1}/$all" else "HTTP/1.1 200 OK")
        sb.append("\r\nContent-Type: ").append(if (isMp4Box(head, skip)) "video/mp4" else "video/mp2t")
        if (all != null) sb.append("\r\nContent-Length: ").append(maxOf(0L, all - from))
        out.write(sb.append("\r\nConnection: close\r\n\r\n").toString().toByteArray(Charsets.ISO_8859_1))
        if (!headOnly) {
            var left = skip + from // still to drop
            var room = if (size >= 0) maxOf(0L, size - from) else Long.MAX_VALUE // still to send
            val body = up.body!!
            var buf = head
            var n = head.size
            while (n >= 0 && room > 0) {
                val s = minOf(left, n.toLong()).toInt()
                left -= s
                val w = minOf(room, (n - s).toLong()).toInt()
                out.write(buf, s, w)
                room -= w
                if (buf === head) buf = ByteArray(64 * 1024)
                if (room > 0) n = body.read(buf)
            }
        }
        out.flush()
    }

    private fun readHead(inp: InputStream): String? {
        val bo = ByteArrayOutputStream()
        var st = 0
        while (bo.size() < 16384) {
            val b = inp.read()
            if (b < 0) return null
            bo.write(b)
            st = when { b == '\r'.code && (st == 0 || st == 2) -> st + 1; b == '\n'.code && (st == 1 || st == 3) -> st + 1; else -> 0 }
            if (st == 4) return String(bo.toByteArray(), Charsets.ISO_8859_1).trimEnd()
        }
        return null
    }

    private fun simple(out: OutputStream, code: Int, msg: String) {
        val b = msg.toByteArray(Charsets.UTF_8)
        out.write("HTTP/1.1 $code ${msg.take(40).replace(Regex("[^ -~]"), "?")}\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: ${b.size}\r\nConnection: close\r\n\r\n".toByteArray(Charsets.ISO_8859_1))
        out.write(b); out.flush()
    }

    private fun resolve(base: String?, ref: String): String? = try {
        if (ref.startsWith("http://") || ref.startsWith("https://")) ref
        else if (base == null || ref.startsWith("data:")) null
        else URI(base).resolve(ref).toString()
    } catch (e: Exception) { null }

    private fun pathOf(url: String) = url.substringBefore('?').substringBefore('#')
    private fun isPlaylistUrl(url: String) = pathOf(url).endsWith(".m3u8", true) || pathOf(url).endsWith(".m3u", true)
    // ffmpeg >= 7.1 only accepts HLS segments with a known media extension, and these CDNs disguise MPEG-TS as ".png".
    private val mediaExt = setOf("ts", "m4s", "mp4", "m4v", "m4a", "aac", "mp3", "ac3", "eac3", "vtt", "webvtt", "cmfv", "cmfa", "mkv", "webm", "flv", "mov")
    private fun extOf(url: String): String { val x = pathOf(url).substringAfterLast('/', "").substringAfterLast('.', "").lowercase(); return if (x in mediaExt) ".$x" else ".ts" }

    private fun hex(s: String) = s.toByteArray(Charsets.UTF_8).joinToString("") { "%02x".format(it) }
    private fun unhex(h: String): String? = try {
        if (h.isEmpty() || h.length % 2 != 0) null else String(ByteArray(h.length / 2) { i -> h.substring(2 * i, 2 * i + 2).toInt(16).toByte() }, Charsets.UTF_8)
    } catch (e: Exception) { null }

    // java.util.Base64 needs API 26 and android.util.Base64 is not available on a plain JVM
    private fun unbase64(s: String): ByteArray {
        val abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
        val out = ByteArrayOutputStream()
        var acc = 0; var bits = 0
        for (ch in s) {
            val v = when (ch) { '-' -> 62; '_' -> 63; else -> abc.indexOf(ch) }
            if (v < 0) continue
            acc = (acc shl 6) or v; bits += 6
            if (bits >= 8) { bits -= 8; out.write((acc shr bits) and 0xff) }
        }
        return out.toByteArray()
    }
}
