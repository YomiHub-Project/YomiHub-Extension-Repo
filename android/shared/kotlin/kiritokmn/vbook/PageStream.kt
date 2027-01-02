package kiritokmn.vbook

import android.graphics.Bitmap
import android.os.Handler
import android.os.Looper
import android.webkit.CookieManager
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import okhttp3.Headers.Companion.toHeaders
import okhttp3.OkHttpClient
import okhttp3.Request
import java.net.URI
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit

/**
 * 0.1.8 (owner): the web player as a server of its own, which the app can play and download like any other stream.
 * Opens the episode's page unseen, notes the playlist or MP4 file that the page's own player asks for, and hands that address over.
 * Nothing is decrypted: a page that plays protected (DRM) or hidden streams gives no result here, its WebView button stays.
 * Segments are not loaded, so the hidden page makes no sound. The idea is the usual WebViewResolver of Aniyomi extensions; the code is our own.
 */
object PageStream {
    class Found(val url: String, val headers: Map<String, String>)

    private val MEDIA = Regex("\\.(?:m3u8|mp4|webm|mkv)(?:[?#&/]|$)|/(?:master|playlist|index)\\.(?:m3u8|txt)", RegexOption.IGNORE_CASE)
    private val PART = Regex("\\.(?:ts|m4s|aac|m4a|mp3|ogg|wav)(?:[?#]|$)", RegexOption.IGNORE_CASE)
    private val ADVERT = Regex("googlesyndication|doubleclick|google-analytics|googletagmanager|(?:^|[/._-])(?:vast|vpaid|preroll|midroll|adserver|ads?)(?:[/._?-]|$)", RegexOption.IGNORE_CASE)
    private val INSIDE = Regex("^(?:localhost|.*\\.local|\\[.*]|\\d+|0x[0-9a-f]+|(?:0|10|127|169\\.254|192\\.168|172\\.(?:1[6-9]|2\\d|3[01]))\\.[\\d.]+)$", RegexOption.IGNORE_CASE)
    private const val PLAY = "(function(){var v=document.querySelectorAll('video');for(var i=0;i<v.length;i++){v[i].muted=true;try{var p=v[i].play();p&&p.catch&&p.catch(function(){})}catch(e){}}" +
        "if(!v.length||v[0].paused){var b=document.querySelector('.jw-icon-display,.vjs-big-play-button,.plyr__control--overlaid,.art-control-playAndPause');b&&b.click()}})()"

    /** What a request of the page is: a film to try, a part of one that is not loaded, or neither. */
    internal enum class Kind { FILM, PART, OTHER }

    internal fun kindOf(url: String): Kind {
        val u = try { URI(url.substringBefore('#').substringBefore('?')) } catch (e: Exception) { return Kind.OTHER }
        if (u.scheme != "https" && u.scheme != "http") return Kind.OTHER
        val host = u.host ?: return Kind.OTHER
        if (INSIDE.matches(host) || ADVERT.containsMatchIn(url)) return Kind.OTHER
        return if (PART.containsMatchIn(u.path.orEmpty())) Kind.PART else if (MEDIA.containsMatchIn(url)) Kind.FILM else Kind.OTHER
    }

    /** A playlist of a film: no advert clip of under a minute, no DRM key. */
    internal fun isFilm(text: String, short: Boolean = false): Boolean {
        if (!text.trimStart('\uFEFF', ' ', '\r', '\n').startsWith("#EXTM3U")) return false
        if (Regex("METHOD=SAMPLE-AES|KEYFORMAT=\"(?!identity\")", RegexOption.IGNORE_CASE).containsMatchIn(text)) return false
        if (text.contains("#EXT-X-STREAM-INF") || (text.contains("#EXTINF") && !text.contains("#EXT-X-ENDLIST"))) return true
        return Regex("#EXTINF:([\\d.]+)").findAll(text).sumOf { it.groupValues[1].toDoubleOrNull() ?: 0.0 } >= (if (short) 3 else 60)
    }

    /** The film named by the page's address itself: a public player with the playlist behind "url=", or a plain file. */
    internal fun named(page: String): String? {
        Regex("[?&](?:url|file|src)=(https?(?::|%3a)[^&#]+)", RegexOption.IGNORE_CASE).find(page)?.let { m ->
            val u = m.groupValues[1].let { if (it.startsWith("http", true) && it.contains("://")) it else java.net.URLDecoder.decode(it, "UTF-8") }
            if (kindOf(u) == Kind.FILM) return u
        }
        return page.takeIf { Regex("\\.(?:m3u8|mp4)$", RegexOption.IGNORE_CASE).containsMatchIn(it.substringBefore('#').substringBefore('?')) }
    }

    fun find(page: String, referer: String, client: OkHttpClient, short: Boolean = false, seconds: Long = 25): Found? {
        val main = Looper.getMainLooper()
        if (!page.startsWith("https://") || Thread.currentThread() === main.thread) return null
        val ui = Handler(main)
        val asked = LinkedBlockingQueue<Found>()
        val seen = HashSet<String>()
        var view: WebView? = null
        var over = false
        ui.post {
            if (over) return@post
            try {
                val w = WebView(appContext())
                view = w
                w.settings.javaScriptEnabled = true
                w.settings.domStorageEnabled = true
                w.settings.mediaPlaybackRequiresUserGesture = false
                w.settings.setSupportMultipleWindows(false)
                w.settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                val ua = w.settings.userAgentString
                w.webViewClient = object : WebViewClient() {
                    override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest): WebResourceResponse? {
                        val url = r.url.toString()
                        when (kindOf(url)) {
                            Kind.OTHER -> return null
                            Kind.PART -> Unit
                            Kind.FILM -> {
                                if (synchronized(seen) { seen.size < 40 && seen.add(url) }) {
                                    val h = LinkedHashMap<String, String>()
                                    for ((k, x) in r.requestHeaders) if (k.lowercase() in setOf("referer", "origin", "user-agent")) h[k] = x
                                    if (h.keys.none { it.equals("user-agent", true) }) h["User-Agent"] = ua
                                    if (h.keys.none { it.equals("referer", true) }) h["Referer"] = page
                                    asked.add(Found(url, h))
                                }
                                if (Regex("\\.m3u8|\\.txt", RegexOption.IGNORE_CASE).containsMatchIn(url)) return null // the page goes on to the next playlist by itself
                            }
                        }
                        return WebResourceResponse("text/plain", "utf-8", 404, "Not loaded", emptyMap(), "".byteInputStream())
                    }
                    override fun onPageStarted(v: WebView, url: String, icon: Bitmap?) { v.evaluateJavascript(PLAY, null) }
                    override fun onPageFinished(v: WebView, url: String) {
                        for (wait in longArrayOf(0, 1500, 4000, 9000)) ui.postDelayed({ if (!over) v.evaluateJavascript(PLAY, null) }, wait)
                    }
                }
                w.loadUrl(page, mapOf("Referer" to referer))
            } catch (e: Throwable) { over = true }
        }
        try {
            val end = System.nanoTime() + TimeUnit.SECONDS.toNanos(seconds)
            while (!over) {
                val left = end - System.nanoTime()
                if (left <= 0) return null
                val c = asked.poll(minOf(left, 500_000_000L), TimeUnit.NANOSECONDS) ?: continue
                val cookie = try { CookieManager.getInstance().getCookie(c.url).orEmpty() } catch (e: Throwable) { "" }
                if (plays(c, client, short)) return c
                if (cookie.isNotEmpty()) Found(c.url, c.headers + ("Cookie" to cookie)).let { if (plays(it, client, short)) return it }
            }
            return null
        } finally {
            over = true
            ui.post { try { view?.stopLoading(); view?.destroy() } catch (e: Throwable) { } }
        }
    }

    private fun plays(c: Found, client: OkHttpClient, short: Boolean): Boolean = try {
        val quick = client.newBuilder().callTimeout(10, TimeUnit.SECONDS).build()
        val list = Regex("\\.(?:m3u8|txt)(?:[?#&/]|$)", RegexOption.IGNORE_CASE).containsMatchIn(c.url)
        val h = if (list) c.headers else c.headers + ("Range" to "bytes=0-15")
        quick.newCall(Request.Builder().url(c.url).headers(h.toHeaders()).build()).execute().use { r ->
            if (list) r.isSuccessful && isFilm(r.peekBody(4_000_000).string(), short)
            else {
                val size = r.header("Content-Range")?.substringAfter('/')?.toLongOrNull() ?: r.header("Content-Length")?.toLongOrNull() ?: 0
                r.isSuccessful && size > (if (short) 200_000 else 5_000_000) && !r.header("Content-Type").orEmpty().startsWith("text/")
            }
        }
    } catch (e: Exception) { false }
}
