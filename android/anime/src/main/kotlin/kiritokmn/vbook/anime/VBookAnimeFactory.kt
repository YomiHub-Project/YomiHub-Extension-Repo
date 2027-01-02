package kiritokmn.vbook.anime

import android.content.SharedPreferences
import androidx.preference.EditTextPreference
import androidx.preference.ListPreference
import androidx.preference.PreferenceScreen
import androidx.preference.SwitchPreferenceCompat
import eu.kanade.tachiyomi.animesource.AnimeSource
import eu.kanade.tachiyomi.animesource.AnimeSourceFactory
import eu.kanade.tachiyomi.animesource.ConfigurableAnimeSource
import eu.kanade.tachiyomi.animesource.model.AnimeFilter
import eu.kanade.tachiyomi.animesource.model.AnimeFilterList
import eu.kanade.tachiyomi.animesource.model.AnimesPage
import eu.kanade.tachiyomi.animesource.model.SAnime
import eu.kanade.tachiyomi.animesource.model.SEpisode
import eu.kanade.tachiyomi.animesource.model.Track
import eu.kanade.tachiyomi.animesource.model.Video
import eu.kanade.tachiyomi.animesource.online.AnimeHttpSource
import kiritokmn.vbook.Http2Bridge
import kiritokmn.vbook.PageStream
import kiritokmn.vbook.SourceDef
import kiritokmn.vbook.VBookRuntime
import kiritokmn.vbook.loadSourceDefs
import okhttp3.Headers
import okhttp3.Headers.Companion.toHeaders
import okhttp3.Request
import okhttp3.Response
import org.json.JSONArray
import org.json.JSONObject
import rx.Observable

private object Assets {
    fun read(path: String): String =
        VBookAnimeFactory::class.java.classLoader!!.getResourceAsStream("assets/$path")!!.bufferedReader().use { it.readText() }
}

class VBookAnimeFactory : AnimeSourceFactory {
    override fun createSources(): List<AnimeSource> =
        loadSourceDefs(Assets.read("vb/sources.json")).filter { it.type == "video" }.map { VBookAnimeSource(it) }
}

open class AnimeSortFilter(name: String, values: Array<String>, val rawValues: Array<String>) :
    AnimeFilter.Sort(name, values)
open class AnimeSelectFilter(val id: String, name: String, values: Array<String>, val rawValues: Array<String>, state: Int = 0) :
    AnimeFilter.Select<String>(name, values, state)
open class AnimeTextFilter(val id: String, name: String) : AnimeFilter.Text(name)
open class AnimeGenreCheckBox(name: String, val value: String) : AnimeFilter.CheckBox(name, false)
open class AnimeGenreGroup(name: String, genres: List<AnimeGenreCheckBox>) : AnimeFilter.Group<AnimeGenreCheckBox>(name, genres)

class VBookAnimeSource(private val def: SourceDef) : AnimeHttpSource(), ConfigurableAnimeSource {
    override val name = def.name
    override val lang = def.lang
    override val supportsLatest = true
    override val id: Long = def.sourceId

    private val preferences: SharedPreferences by lazy {
        kiritokmn.vbook.appContext().getSharedPreferences("source_$id", 0x0000)
    }
    // 0.0.6: custom domain (free text) > domain picked from the list > default
    override val baseUrl: String get() = listOf("DOMAIN_CUSTOM", "DOMAIN").firstNotNullOfOrNull { k -> preferences.getString(k, null)?.trim()?.takeIf { it.startsWith("http://") || it.startsWith("https://") } }?.trimEnd('/') ?: def.baseUrl

    private val rt by lazy { VBookRuntime(Assets::read, def, client, preferences) }

    override fun headersBuilder(): Headers.Builder = super.headersBuilder().add("Referer", "$baseUrl/")

    private fun page(o: JSONObject): AnimesPage {
        val items = o.getJSONObject("result").getJSONArray("items")
        val list = (0 until items.length()).map { i ->
            val it = items.getJSONObject(i)
            SAnime.create().apply { url = it.getString("link"); title = it.getString("name"); thumbnail_url = it.optString("cover").ifBlank { null } }
        }
        return AnimesPage(list, o.getJSONObject("result").optBoolean("hasNext"))
    }

    override fun fetchPopularAnime(page: Int): Observable<AnimesPage> = Observable.fromCallable { page(rt.callObject("popular", page)) }
    override fun fetchLatestUpdates(page: Int): Observable<AnimesPage> = Observable.fromCallable { page(rt.callObject("latest", page)) }
    override fun fetchSearchAnime(page: Int, query: String, filters: AnimeFilterList): Observable<AnimesPage> =
        Observable.fromCallable { page(rt.callObject("search", query, page, serializeFilters(filters))) }

    // 0.1.4: read from the package. Apps ask for the filters on the UI thread, which must not wait for a running script.
    private val filterDefs: List<JSONObject> by lazy {
        val a = JSONArray(Assets.read("vb/filters.json"))
        (0 until a.length()).map { a.getJSONObject(it) }
    }

    override fun getFilterList(): AnimeFilterList {
        val list = mutableListOf<AnimeFilter<*>>()
        for (d in filterDefs) {
            val id = d.getString("id")
            val title = d.getString("title")
            val type = d.getString("type")
            when {
                id == "sort" || type == "sort" -> {
                    val opts = d.getJSONArray("options")
                    val labels = Array(opts.length()) { opts.getJSONObject(it).getString("label") }
                    val values = Array(opts.length()) { opts.getJSONObject(it).getString("value") }
                    list.add(AnimeSortFilter(title, labels, values))
                }
                type == "select" -> {
                    val opts = d.getJSONArray("options")
                    val labels = Array(opts.length()) { opts.getJSONObject(it).getString("label") }
                    val values = Array(opts.length()) { opts.getJSONObject(it).getString("value") }
                    list.add(AnimeSelectFilter(id, title, labels, values))
                }
                type == "text" -> {
                    list.add(AnimeTextFilter(id, title))
                }
                type == "multi-select" || id == "genres" -> {
                    val opts = d.getJSONArray("options")
                    val cbs = (0 until opts.length()).map {
                        val o = opts.getJSONObject(it)
                        AnimeGenreCheckBox(o.getString("label"), o.getString("value"))
                    }
                    list.add(AnimeGenreGroup(title, cbs))
                }
            }
        }
        return AnimeFilterList(list)
    }

    private fun serializeFilters(filters: AnimeFilterList): String {
        if (filters.isEmpty()) return ""
        val json = JSONObject()
        val genresArr = JSONArray()
        for (f in filters) {
            when (f) {
                is AnimeSortFilter -> {
                    f.state?.let { sel ->
                        json.put("sort", f.rawValues.getOrNull(sel.index) ?: "")
                        json.put("sortAscending", sel.ascending)
                    }
                }
                is AnimeSelectFilter -> {
                    val v = f.rawValues.getOrNull(f.state) ?: ""
                    json.put(f.id, v)
                }
                is AnimeTextFilter -> {
                    if (f.state.isNotBlank()) {
                        json.put(f.id, f.state.trim())
                    }
                }
                is AnimeGenreGroup -> {
                    for (cb in f.state) {
                        if (cb.state) genresArr.put(cb.value)
                    }
                }
                else -> {}
            }
        }
        if (genresArr.length() > 0) {
            json.put("genres", genresArr)
        }
        return json.toString()
    }

    override fun fetchAnimeDetails(anime: SAnime): Observable<SAnime> = Observable.fromCallable {
        val d = rt.callObject("detail", anime.url).getJSONObject("result")
        keepWeb(listOf(anime.url to d.optString("web")))
        SAnime.create().apply {
            url = anime.url
            title = d.optString("name").ifBlank { anime.title }
            thumbnail_url = d.optString("cover").ifBlank { anime.thumbnail_url }
            author = d.optString("author").ifBlank { null }
            description = listOf(d.optString("description"), d.optString("detail")).filter { it.isNotBlank() }.joinToString("\n\n")
            val g = d.optJSONArray("genres")
            genre = if (g == null) null else (0 until g.length()).joinToString(", ") { g.getString(it) }
            status = if (d.optBoolean("ongoing", true)) SAnime.ONGOING else SAnime.COMPLETED
            initialized = true
        }
    }

    override fun fetchEpisodeList(anime: SAnime): Observable<List<SEpisode>> = Observable.fromCallable {
        val arr = rt.callObject("chapters", anime.url).getJSONArray("result")
        keepWeb((0 until arr.length()).map { i -> arr.getJSONObject(i).let { it.getString("url") to it.optString("web") } })
        (0 until arr.length()).map { i ->
            val c = arr.getJSONObject(i)
            SEpisode.create().apply { url = c.getString("url"); name = c.getString("name"); episode_number = (i + 1).toFloat() }
        }.reversed()
    }

    override fun fetchVideoList(episode: SEpisode): Observable<List<Video>> = Observable.fromCallable {
        // 0.1.8: the site's web player is the last server (PageStream), also where the scripts found nothing; it can be downloaded like the others.
        var why: Exception? = null
        val arr = try { rt.callObject("videos", episode.url).getJSONArray("result") } catch (e: Exception) { why = e; JSONArray() }
        val web = if (arr.length() == 0 || preferences.getBoolean("WEB_SERVER", false)) fromPage(episode) else null
        why?.let { if (web == null) throw it }
        (0 until arr.length()).map { i ->
            val v = arr.getJSONObject(i)
            val hj = v.optJSONObject("headers")
            val headers = if (hj == null) headers else hj.keys().asSequence().associateWith { hj.getString(it) }.toHeaders()
            val subs = v.optJSONArray("subtitles")
            val tracks = if (subs == null) emptyList() else (0 until subs.length()).map { s -> subs.getJSONObject(s).let { Track(it.getString("file"), it.optString("label", "Sub")) } }
            // 0.0.5: streams whose CDN refuses HTTP/1.1 (flag `http2`, e.g. NguonC) are played through the loopback
            // HTTP/2 bridge, because the mpv/ffmpeg player of Aniyomi cannot speak HTTP/2.
            // 0.1.8: other playlists pass through it too, so that adverts spliced into the film are cut; the film itself is fetched directly.
            val raw = v.getString("url")
            val h2 = v.optBoolean("http2")
            val cut = preferences.getBoolean("CUT_ADS", true)
            val url = if (h2 || (cut && PLAYLIST.containsMatchIn(raw))) bridged(raw, headers, cut, !h2) else raw
            val auds = v.optJSONArray("audios")
            val audioTracks = if (auds == null) emptyList() else (0 until auds.length()).map { a -> auds.getJSONObject(a).let { Track(it.getString("file"), it.optString("label", "Audio")) } }
            Video(url, v.optString("quality", "Default"), url, headers, tracks, audioTracks)
        } + listOfNotNull(web)
    }

    private fun fromPage(episode: SEpisode): Video? {
        if (def.webless) return null
        val page = getEpisodeUrl(episode).let { if (it.startsWith("/")) baseUrl + it else it }
        if (Regex("\\.(?:m3u8|mp4)(?:[?#]|$)").containsMatchIn(page)) return null
        val f = try { PageStream.find(page, "$baseUrl/", client) } catch (e: Exception) { null } ?: return null
        val cut = preferences.getBoolean("CUT_ADS", true)
        val h = f.headers.toHeaders()
        val url = if (cut && PLAYLIST.containsMatchIn(f.url)) bridged(f.url, h, true, true) else f.url
        return Video(url, "$name (web)", url, h)
    }

    private val PLAYLIST = Regex("^https?://[^?#]+\\.m3u8", RegexOption.IGNORE_CASE)

    private fun bridged(url: String, h: Headers, cut: Boolean, direct: Boolean): String = try {
        Http2Bridge.register(url, h.names().associateWith { h[it] ?: "" }, cut, direct) { u, hs ->
            val r = client.newCall(Request.Builder().url(u).headers(hs.toHeaders()).build()).execute()
            Http2Bridge.Upstream(r.code, r.headers.names().associateWith { r.header(it) ?: "" }, r.body?.byteStream(), r.request.url.toString()) { r.close() }
        }
    } catch (e: Exception) { url }

    // 0.1.6.1: a film taken from a public directory has no page of its own on the site (404), so the WebView button opens the
    // site's search for its original name; the user then watches there with the site's own player.
    override fun getAnimeUrl(anime: SAnime): String {
        webOf(anime.url)?.let { return it }
        if (def.webSearch.isEmpty() || Regex("/phim/[^/]+-a\\d+(/|$)").containsMatchIn(anime.url)) return anime.url
        val q = Regex("(?m)^Tên gốc: (.+)$").find(anime.description.orEmpty())?.groupValues?.get(1)?.trim() ?: anime.title
        return def.webSearch.replace("{q}", java.net.URLEncoder.encode(q, "UTF-8"))
    }
    override fun getEpisodeUrl(episode: SEpisode): String = webOf(episode.url) ?: episode.url

    // 0.1.7.1: where a film or episode address is a directory entry or a stream, the script also names the site's own page for it. The
    // address itself never changes (Aniyomi matches the watch history by it), so the page is remembered here for the WebView button.
    private fun webOf(url: String): String? = preferences.getString("web:$url", null)?.takeIf { it.startsWith("https://") }
    private fun keepWeb(pages: List<Pair<String, String>>) {
        val new = pages.filter { it.second.startsWith("https://") && it.second != it.first }
        if (new.isEmpty()) return
        val old = preferences.all.keys.filter { it.startsWith("web:") }
        preferences.edit().apply {
            if (old.size > 3000) old.forEach { remove(it) }
            new.forEach { putString("web:${it.first}", it.second) }
        }.apply()
    }

    override fun setupPreferenceScreen(screen: PreferenceScreen) {
        // 0.0.6: flexible domain switching — pick a known domain (incl. the ones in the owner's Excel sheet) or type a new one
        val doms = (listOf(def.baseUrl) + def.domains).map { it.trim().trimEnd('/') }.filter { it.isNotEmpty() }.distinct().toTypedArray()
        ListPreference(screen.context).apply {
            key = "DOMAIN"
            title = "Tên miền / Domain"
            entries = doms; entryValues = doms
            summary = "%s"
            setDefaultValue(doms.first())
        }.also(screen::addPreference)
        EditTextPreference(screen.context).apply {
            key = "DOMAIN_CUSTOM"
            title = "Tên miền tuỳ chỉnh / Custom domain"
            summary = "Để trống = dùng tên miền đã chọn ở trên. Hiện tại: $baseUrl"
            dialogTitle = "Tên miền tuỳ chỉnh"
            dialogMessage = "Nhập tên miền mới khi trang đổi địa chỉ (VD: https://example.com). Để trống để dùng danh sách."
            setDefaultValue("")
        }.also(screen::addPreference)
        SwitchPreferenceCompat(screen.context).apply {
            key = "CUT_ADS"
            title = "Cắt quảng cáo chèn trong phim / Cut in-stream ads"
            summary = "Tắt nếu phim lỗi, hoặc khi phát sang TV qua Chromecast"
            setDefaultValue(true)
        }.also(screen::addPreference)
        SwitchPreferenceCompat(screen.context).apply {
            key = "WEB_SERVER"
            title = "Luôn thêm máy chủ WebView / Always add the web player"
            summary = "Mở ngầm trang phim để lấy luồng, mỗi tập chờ thêm tối đa 25 giây. Khi tắt, chỉ dùng lúc không có máy chủ nào khác."
            setDefaultValue(false)
        }.also(screen::addPreference)
        def.prefs.forEach { p ->
            EditTextPreference(screen.context).apply {
                key = p[0]; title = p[1]; summary = p[2].ifBlank { null }; dialogTitle = p[1]; dialogMessage = p[2]; setDefaultValue(p[3])
            }.also(screen::addPreference)
        }
    }

    // The request/parse pairs are unused: every fetch* above is overridden and delegates to the vBook runtime.
    override fun popularAnimeRequest(page: Int): Request = throw UnsupportedOperationException()
    override fun popularAnimeParse(response: Response): AnimesPage = throw UnsupportedOperationException()
    override fun latestUpdatesRequest(page: Int): Request = throw UnsupportedOperationException()
    override fun latestUpdatesParse(response: Response): AnimesPage = throw UnsupportedOperationException()
    override fun searchAnimeRequest(page: Int, query: String, filters: AnimeFilterList): Request = throw UnsupportedOperationException()
    override fun searchAnimeParse(response: Response): AnimesPage = throw UnsupportedOperationException()
    override fun animeDetailsParse(response: Response): SAnime = throw UnsupportedOperationException()
    override fun episodeListParse(response: Response): List<SEpisode> = throw UnsupportedOperationException()
}
