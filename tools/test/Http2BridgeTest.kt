// 0.0.5: plain-JVM test of android/shared/kotlin/kiritokmn/vbook/Http2Bridge.kt (no Android, no OkHttp, no network).
// A fake "CDN" Fetcher serves playlists / segments (labelled image/png like NguonC); HttpURLConnection plays the
// HTTP/1.1 player (mpv/ffmpeg). Covers data: playlists (also a full film, 1500 segments), master/variant/key/rendition
// rewriting, Range, HEAD, 403 passthrough, unknown token.
// Run (Kotlin compiler 2.x, JDK 17+), from the repo root:
//   kotlinc android/shared/kotlin/kiritokmn/vbook/Http2Bridge.kt -jvm-target 1.8 -d .build/h2/main
//   kotlinc tools/test/Http2BridgeTest.kt -cp .build/h2/main -d .build/h2/test -nowarn
//   kotlin -cp .build/h2/main:.build/h2/test Http2BridgeTestKt        (Windows: ';' instead of ':')
import kiritokmn.vbook.Http2Bridge
import java.io.ByteArrayInputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.Base64

var failures = 0
fun check(name: String, cond: Boolean, info: String = "") { println((if (cond) "PASS " else "FAIL ") + name + (if (info.isNotEmpty()) "  [$info]" else "")); if (!cond) failures++ }

class Resp(val code: Int, val body: ByteArray, val headers: Map<String, List<String>>)
fun get(url: String, method: String = "GET", range: String? = null): Resp {
    val c = URL(url).openConnection(java.net.Proxy.NO_PROXY) as HttpURLConnection
    c.requestMethod = method; if (range != null) c.setRequestProperty("Range", range)
    c.connectTimeout = 5000; c.readTimeout = 10000
    return try {
        val code = c.responseCode
        val s = if (code >= 400) c.errorStream else c.inputStream
        Resp(code, s?.readBytes() ?: ByteArray(0), c.headerFields.filterKeys { it != null })
    } catch (e: Exception) { Resp(-1, (e.javaClass.simpleName + ": " + e.message).toByteArray(), emptyMap()) }
}

val PNG: ByteArray = Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==")
val MP4: ByteArray = byteArrayOf(0, 0, 0, 16) + "stypmsdh".toByteArray() + ByteArray(4) + byteArrayOf(0, 0, 0, 8) + "moof".toByteArray()
// Film4K: the segment is the data of a "raWa" chunk of the picture (larger than one read, so the end is cut in the streamed part)
val BIG: ByteArray = MP4 + ByteArray(200_000) { (it % 251).toByte() }
val CHUNKED: ByteArray = PNG.copyOf(PNG.size - 12) + byteArrayOf((BIG.size shr 24).toByte(), (BIG.size shr 16).toByte(), (BIG.size shr 8).toByte(), BIG.size.toByte()) +
    "raWa".toByteArray() + BIG + byteArrayOf(1, 2, 3, 4) + PNG.copyOfRange(PNG.size - 12, PNG.size)

// fake CDN: segment bytes = "SEG:" + url, labelled image/png like NguonC; honours Range; records request headers
val seen = mutableListOf<Pair<String, Map<String, String>>>()
val cdn = Http2Bridge.Fetcher { url, h ->
    synchronized(seen) { seen.add(url to h) }
    when {
        url.endsWith("master.m3u8") -> Http2Bridge.Upstream(200, mapOf("Content-Type" to "application/vnd.apple.mpegurl"),
            ByteArrayInputStream("#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=800000\nhd/index.m3u8\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID=\"a\",URI=\"audio/a.m3u8\"\n".toByteArray())) {}
        url.endsWith("hd/index.m3u8") -> Http2Bridge.Upstream(200, emptyMap(),
            ByteArrayInputStream("#EXTM3U\r\n#EXT-X-KEY:METHOD=AES-128,URI=\"../key.bin\"\r\n#EXTINF:4,\r\nseg0.png\r\n#EXTINF:4,\r\n/abs/seg1.png?t=1\r\n#EXT-X-ENDLIST\r\n".toByteArray())) {}
        // 0.1.8, Film4K: 1x1 PNG, then an MP4 segment; and a PNG with nothing behind it
        url.contains("pngmp4") -> Http2Bridge.Upstream(200, mapOf("Content-Type" to "image/png", "Content-Length" to "${(PNG + MP4).size}"), ByteArrayInputStream(PNG + MP4)) {}
        url.contains("pngchunk") -> Http2Bridge.Upstream(200, mapOf("Content-Type" to "image/png", "Content-Length" to "${CHUNKED.size}"), ByteArrayInputStream(CHUNKED)) {}
        url.contains("pngonly") -> Http2Bridge.Upstream(200, mapOf("Content-Type" to "image/png", "Content-Length" to "${PNG.size}"), ByteArrayInputStream(PNG)) {}
        url.contains("forbidden") -> Http2Bridge.Upstream(403, emptyMap(), ByteArrayInputStream("blocked".toByteArray())) {}
        else -> {
            val full = ("SEG:" + url).toByteArray()
            val r = h["Range"]
            if (r != null) {
                val (a, b) = r.removePrefix("bytes=").split("-").map { it.toInt() }
                val part = full.copyOfRange(a, minOf(b + 1, full.size))
                Http2Bridge.Upstream(206, mapOf("Content-Type" to "image/png", "Content-Range" to "bytes $a-${a + part.size - 1}/${full.size}", "Content-Length" to "${part.size}"), ByteArrayInputStream(part)) {}
            } else Http2Bridge.Upstream(200, mapOf("Content-Type" to "image/png", "Content-Length" to "${full.size}"), ByteArrayInputStream(full)) {}
        }
    }
}
val H = mapOf("User-Agent" to "UA-test", "Referer" to "https://embed.example/")

fun dataPlaylist(n: Int): String {
    val sb = StringBuilder("#EXTM3U\n#EXT-X-TARGETDURATION:4\n")
    for (i in 0 until n) sb.append("#EXTINF:4.0,\nhttps://s1.cdn.example/stream/v/aaaaaaaabbbbbbbbccccccccdddddddd/streamaaa${"%04d".format(i)}.png?sig=0123456789abcdef0123456789abcdef&exp=1763000000\n")
    sb.append("#EXT-X-ENDLIST\n")
    return "data:application/x-mpegURL;base64," + Base64.getEncoder().encodeToString(sb.toString().toByteArray())
}
fun segLines(pl: String) = pl.lines().filter { it.isNotBlank() && !it.startsWith("#") }

fun main() {
    // 1. small data: playlist (what NguonC returns), then fetch a segment through the bridge
    val u1 = Http2Bridge.register(dataPlaylist(3), H, cdn)
    val r1 = get(u1)
    check("data: playlist (3 segments) served", r1.code == 200, "HTTP ${r1.code}, url ${u1.length} chars")
    val segs = segLines(String(r1.body))
    check("all segment URIs rewritten to the bridge", segs.size == 3 && segs.all { it.startsWith("http://127.0.0.1:") && it.endsWith(".ts") }, segs.firstOrNull() ?: "")
    if (segs.isNotEmpty()) {
        val s = get(segs[0])
        check("segment proxied, bytes intact", s.code == 200 && String(s.body).startsWith("SEG:https://s1.cdn.example/"), "HTTP ${s.code}")
        check("image/png relabelled", s.headers["Content-Type"]?.firstOrNull() == "application/octet-stream", s.headers["Content-Type"].toString())
        check("source headers forwarded upstream", seen.last().second == H, seen.last().second.toString())
        val rr = get(segs[1], range = "bytes=0-3")
        check("Range forwarded, 206 + 4 bytes", rr.code == 206 && String(rr.body) == "SEG:", "HTTP ${rr.code} '${String(rr.body)}'")
        val hd = get(segs[2], method = "HEAD")
        check("HEAD answered", hd.code == 200, "HTTP ${hd.code}")
    }

    // 2. remote master playlist with relative variant / key / rendition URIs
    val u2 = Http2Bridge.register("https://cdn.example/v/master.m3u8", H, cdn)
    val m = get(u2); val mt = String(m.body)
    val variant = segLines(mt).firstOrNull() ?: ""
    check("master playlist: variant -> bridge playlist", m.code == 200 && variant.contains("/p/") && variant.endsWith(".m3u8"), variant.take(60))
    check("master playlist: EXT-X-MEDIA URI -> bridge playlist", Regex("URI=\"http://127\\.0\\.0\\.1:\\d+/[0-9a-f]+/p/[0-9a-f]+\\.m3u8\"").containsMatchIn(mt))
    val v = get(variant); val vt = String(v.body)
    check("variant served", v.code == 200, "HTTP ${v.code}")
    check("key URI -> .key on bridge", Regex("URI=\"http://127\\.0\\.0\\.1:\\d+/[0-9a-f]+/s/[0-9a-f]+\\.key\"").containsMatchIn(vt))
    val vs = segLines(vt)
    if (vs.size == 2) {
        val a = String(get(vs[0]).body); val b = String(get(vs[1]).body)
        check("relative segment resolved", a == "SEG:https://cdn.example/v/hd/seg0.png", a)
        check("root-relative segment resolved", b == "SEG:https://cdn.example/abs/seg1.png?t=1", b)
    } else check("variant has 2 segments", false, vs.toString())

    // 3. errors
    check("unknown token -> 404", get(u1.replace(Regex("/[0-9a-f]{24}/"), "/000000000000000000000000/")).code == 404)
    val u3 = Http2Bridge.register("https://cdn.example/forbidden/x.m3u8", H, cdn)
    check("upstream 403 passed through", get(u3).code == 403)

    // 4. full-length film: NguonC hands the whole playlist as a data: URI (~1500 segments for 100 min)
    val u4 = Http2Bridge.register(dataPlaylist(1500), H, cdn)
    val r4 = get(u4)
    check("data: playlist of a full film (1500 segments) served", r4.code == 200 && segLines(String(r4.body)).size == 1500, "HTTP ${r4.code}, player URL ${u4.length} chars")
    if (r4.code == 200) { val s = get(segLines(String(r4.body)).last()); check("last segment of the film proxied", s.code == 200 && String(s.body).contains("streamaaa1499.png"), "HTTP ${s.code}") }

    // 5. a direct file stream (not HLS)
    val u5 = Http2Bridge.register("https://cdn.example/movie.mp4?x=1", H, cdn)
    val r5 = get(u5, range = "bytes=0-3")
    check("direct mp4 stream: short URL, Range works", u5.endsWith("/s/0.mp4") && r5.code == 206 && String(r5.body) == "SEG:", "$u5 HTTP ${r5.code}")

    // 6. a picture glued in front of an MP4 segment is cut off, a plain picture is left alone
    val u6 = Http2Bridge.register("https://cdn.example/pngmp4", H, cdn)
    val r6 = get(u6)
    check("PNG in front of MP4 cut off", r6.code == 200 && r6.body.contentEquals(MP4) && r6.headers["Content-Type"]?.firstOrNull() == "video/mp4", "${r6.body.size} bytes ${r6.headers["Content-Type"]}")
    val r6b = get(u6, range = "bytes=16-")
    check("PNG in front of MP4: resume at 16", r6b.code == 206 && r6b.body.contentEquals(MP4.copyOfRange(16, MP4.size)), "HTTP ${r6b.code} ${r6b.body.size} bytes")
    val u8 = Http2Bridge.register("https://cdn.example/pngchunk", H, cdn)
    val r8 = get(u8)
    check("MP4 inside a PNG chunk: only the film", r8.body.contentEquals(BIG) && r8.headers["Content-Length"]?.firstOrNull() == "${BIG.size}", "${r8.body.size} of ${BIG.size} bytes")
    val r8b = get(u8, range = "bytes=150000-")
    check("MP4 inside a PNG chunk: resume", r8b.code == 206 && r8b.body.contentEquals(BIG.copyOfRange(150000, BIG.size)), "HTTP ${r8b.code} ${r8b.body.size} bytes")
    val r7 = get(Http2Bridge.register("https://cdn.example/pngonly", H, cdn))
    check("plain picture untouched", r7.body.contentEquals(PNG), "${r7.body.size} bytes")

    // 7. adverts spliced into a film (KKPhim, 02/01/2027): /vN/<hash>/ is an advert, convertvN/ is the film with text burnt in; segments stay direct
    val film = (1..40).joinToString("") { n ->
        "#EXTINF:10.0,\nf$n.ts\n" + when (n) {
            10 -> "#EXT-X-DISCONTINUITY\n#EXTINF:4.64,\nconvertv9/a1.ts\n#EXT-X-DISCONTINUITY\n#EXT-X-DISCONTINUITY\n#EXTINF:2.8,\nconvertv9/a2.ts\n#EXT-X-DISCONTINUITY\n"
            20 -> "#EXT-X-DISCONTINUITY\n#EXT-X-KEY:METHOD=NONE\n#EXTINF:5.833,\n/v9/d3b5/segment_0001.ts\n#EXTINF:2.733,\n/v9/d3b5/segment_0002.ts\n#EXT-X-DISCONTINUITY\n"
            30 -> "#EXT-X-DISCONTINUITY\n" // a cut of the film itself
            else -> ""
        }
    }
    val kk = "#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:10\n$film#EXT-X-ENDLIST\n"
    val lists = Http2Bridge.Fetcher { url, _ ->
        fun pl(t: String, at: String = url) = Http2Bridge.Upstream(200, emptyMap(), ByteArrayInputStream(t.toByteArray()), at) {}
        when {
            url.contains("master") -> pl("#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1\nhls/index.m3u8\n", "https://moved.example/film/master.m3u8")
            url.contains("live") -> pl(kk.replace("#EXT-X-ENDLIST\n", ""))
            url.contains("gone") -> Http2Bridge.Upstream(403, emptyMap(), null) {}
            else -> pl(kk)
        }
    }
    val m9 = String(get(Http2Bridge.register("https://cdn.example/film/master.m3u8", H, true, true, lists)).body)
    val v9 = m9.lines().first { it.startsWith("http") }
    val t9 = String(get(v9).body)
    val seg9 = t9.lines().filter { it.startsWith("http") }
    check("adverts cut, film whole and direct", seg9.size == 42 && seg9.all { Regex("^https://moved\\.example/film/hls/(f\\d+|convertv9/a\\d)\\.ts$").matches(it) }, "${seg9.size} segments, first ${seg9.firstOrNull()}")
    check("cut list stays valid", t9.startsWith("#EXTM3U") && t9.trim().endsWith("#EXT-X-ENDLIST") && !t9.contains("METHOD=NONE") && Regex("#EXTINF").findAll(t9).count() == 42)
    fun segs(u: String, cut: Boolean) = String(get(Http2Bridge.register(u, H, cut, true, lists)).body).lines().count { it.startsWith("http") }
    check("switched off: nothing cut", segs("https://cdn.example/a.m3u8", false) == 44)
    check("live list left alone", segs("https://cdn.example/live.m3u8", true) == 44)
    val c10 = URL(Http2Bridge.register("https://cdn.example/gone.m3u8", H, true, true, lists)).openConnection() as HttpURLConnection
    c10.instanceFollowRedirects = false
    check("playlist refused: the player gets the original address", c10.responseCode == 302 && c10.getHeaderField("Location") == "https://cdn.example/gone.m3u8")
    val odd = "#EXTM3U\n#EXTINF:10,\n/a/1.ts\n#EXT-X-DISCONTINUITY\n#EXTINF:10,\n/b/2.ts\n#EXT-X-ENDLIST"
    check("two equal halves: nothing cut", Http2Bridge.cutAds(odd, "https://x.example/i.m3u8") == odd)

    println(if (failures == 0) "ALL PASSED" else "$failures FAILED")
    System.exit(if (failures == 0) 0 else 1)
}
