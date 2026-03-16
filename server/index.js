import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import axios from "axios"
import { spawn } from "child_process"
import { createReadStream, unlink, existsSync, copyFileSync } from "fs"
import { tmpdir } from "os"
import { join, dirname } from "path"
import { fileURLToPath } from "url"

const __dirname = dirname(fileURLToPath(import.meta.url))
import { createClient } from "@supabase/supabase-js"
import nodemailer from "nodemailer"
import { createRequire } from "module"
const require = createRequire(import.meta.url)
const ffmpegStatic = require("ffmpeg-static")

dotenv.config({ path: join(__dirname, ".env") })

const app  = express()
const PORT = process.env.PORT || 3001

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
)

app.use(cors({
  origin: (origin, callback) => {
    const allowed =
      !origin ||
      /^http:\/\/localhost(:\d+)?$/.test(origin) ||
      /\.vercel\.app$/.test(origin) ||
      origin === "https://clipfarm.ai" ||
      (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL)
    allowed ? callback(null, true) : callback(new Error("Not allowed by CORS"))
  }
}))
app.use(express.json())

// ── Middleware ────────────────────────────────────────────

const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization
  console.log("Auth header:", authHeader ? "present" : "missing")
  const token = authHeader?.replace("Bearer ", "")
  if (!token) return res.status(401).json({ error: "No token provided" })
  const { data: { user }, error } = await supabase.auth.getUser(token)
  console.log("Auth result:", user ? "valid" : error?.message)
  if (error || !user) return res.status(401).json({ error: "Invalid token" })
  req.user = user
  next()
}

const requireAdmin = async (req, res, next) => {
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", req.user.id)
    .single()
  if (profile?.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" })
  }
  next()
}

// ── Vimeo helpers ─────────────────────────────────────────

const vimeoHeaders = () => ({
  Authorization: `Bearer ${process.env.VIMEO_ACCESS_TOKEN}`,
  Accept: "application/vnd.vimeo.*+json;version=3.4"
})

const secondsToISO = (totalSeconds) => {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  if (h > 0) return `PT${h}H${m}M${s}S`
  return `PT${m}M${s}S`
}

const mapVimeoVideo = (video) => {
  const videoId = video.uri.replace("/videos/", "")
  return {
    id: videoId,
    title: video.name,
    channel: video.user?.name || "",
    thumbnail: video.pictures?.sizes?.[3]?.link || video.pictures?.sizes?.[2]?.link || "",
    publishedAt: video.created_time,
    views: video.stats?.plays || 0,
    duration: secondsToISO(video.duration || 0),
    definition: (video.width || 0) >= 1080 ? "hd" : "sd",
    platform: "Vimeo",
    embedUrl: `https://player.vimeo.com/video/${videoId}`
  }
}

// ── Routes ────────────────────────────────────────────────

app.get("/health", (req, res) => {
  res.json({ status: "ok", app: "clipfarm.ai" })
})

app.get("/api/me", requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", req.user.id)
    .single()
  if (error) return res.status(404).json({ error: "Profile not found" })
  res.json(data)
})

// ── Search (YouTube + Vimeo) ──────────────────────────────

app.get("/api/search", requireAuth, async (req, res) => {
  const { q, maxResults = 12, videoDuration, videoDefinition, platform = "youtube" } = req.query

  if (!q) return res.status(400).json({ error: "Query is required" })

  try {
    // ── Vimeo ─────────────────────────────────────────────
    if (platform === "vimeo") {
      console.log("Vimeo search:", q)

      try {
        const vimeoResponse = await axios.get("https://api.vimeo.com/videos", {
          headers: {
            Authorization: `Bearer ${process.env.VIMEO_ACCESS_TOKEN}`,
            Accept: "application/vnd.vimeo.*+json;version=3.4"
          },
          params: {
            query:     q,
            per_page:  maxResults,
            sort:      "relevant",
            direction: "desc",
            filter:    "playable"
          }
        })

        const results = (vimeoResponse.data.data || []).map(mapVimeoVideo)

        return res.json({
          results,
          totalResults: vimeoResponse.data.total || results.length,
          query: q
        })
      } catch (error) {
        console.error("Vimeo error:", error.response?.data || error.message)
        const vimeoMsg = error.response?.data?.error || error.message || "Vimeo search failed"
        const statusCode = error.response?.status || 500
        return res.status(statusCode).json({
          error: "Search failed",
          details: vimeoMsg
        })
      }
    }

    // ── YouTube — scraped via yt-dlp (no API key, no quota) ──
    console.log(`YouTube search (yt-dlp): "${q}"`)

    const count  = parseInt(maxResults) || 12
    const search = `ytsearch${count}:${q}`

    const ytArgs = [
      search,
      "--dump-json",
      "--no-download",
      "--flat-playlist",
      "--no-warnings",
      "--quiet"
    ]

    // Duration filter (yt-dlp match-filter uses seconds)
    if (videoDuration === "short")       ytArgs.push("--match-filter", "duration < 240")
    else if (videoDuration === "medium") ytArgs.push("--match-filter", "duration >= 240 & duration <= 1200")
    else if (videoDuration === "long")   ytArgs.push("--match-filter", "duration > 1200")

    // Use cookies if available (bypasses bot detection on cloud IPs)
    const cookiesPath = "/etc/secrets/yt-dlp-cookies.txt"
    const writableCookiesPath = join(tmpdir(), "yt-dlp-cookies.txt")
    if (existsSync(cookiesPath)) {
      if (!existsSync(writableCookiesPath)) copyFileSync(cookiesPath, writableCookiesPath)
      ytArgs.push("--cookies", writableCookiesPath)
    }

    const ytdlp = spawn("yt-dlp", ytArgs)

    let raw = ""
    let errRaw = ""

    ytdlp.stdout.on("data", chunk => { raw += chunk.toString() })
    ytdlp.stderr.on("data", chunk => { errRaw += chunk.toString() })

    ytdlp.on("error", () => {
      res.status(500).json({ error: "yt-dlp not found. Run: brew install yt-dlp" })
    })

    ytdlp.on("close", (code) => {
      if (code !== 0 && !raw.trim()) {
        console.error("yt-dlp search error:", errRaw)
        return res.status(500).json({ error: "Search failed", details: errRaw || "yt-dlp exited with error" })
      }

      const results = raw.trim().split("\n")
        .filter(Boolean)
        .map(line => {
          try {
            const v = JSON.parse(line)
            const totalSecs = v.duration || 0
            const h = Math.floor(totalSecs / 3600)
            const m = Math.floor((totalSecs % 3600) / 60)
            const s = totalSecs % 60
            const isoDuration = h > 0 ? `PT${h}H${m}M${s}S` : `PT${m}M${s}S`

            // yt-dlp returns thumbnails array sorted smallest→largest; pick last (highest res)
            const thumbs = v.thumbnails || []
            const thumbnail = thumbs.length
              ? thumbs[thumbs.length - 1].url
              : `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`

            // Guess definition from thumbnail URL or height if available
            const height = v.height || (thumbs[thumbs.length - 1]?.height) || 0
            const definition = height >= 720 ? "hd" : "sd"

            return {
              id:          v.id,
              title:       v.title       || "",
              channel:     v.uploader    || v.channel || "",
              thumbnail,
              publishedAt: v.upload_date || "",
              views:       v.view_count  || 0,
              duration:    isoDuration,
              definition,
              platform:    "YouTube",
              embedUrl:    `https://www.youtube.com/embed/${v.id}`
            }
          } catch {
            return null
          }
        })
        .filter(Boolean)

      res.json({ results, totalResults: results.length, query: q })
    })

  } catch (error) {
    console.error("Search error:", error)
    res.status(500).json({
      error: "Search failed",
      details: error.message
    })
  }
})

// ── Single video details ──────────────────────────────────

app.get("/api/video/:id", requireAuth, async (req, res) => {
  const { id }    = req.params
  const isVimeo   = /^\d+$/.test(id)

  try {
    if (isVimeo) {
      const response = await axios.get(`https://api.vimeo.com/videos/${id}`, {
        headers: vimeoHeaders()
      })
      return res.json(mapVimeoVideo(response.data))
    }

    // YouTube
    const response = await axios.get(
      "https://www.googleapis.com/youtube/v3/videos",
      {
        params: {
          key:  process.env.YOUTUBE_API_KEY,
          id,
          part: "snippet,statistics,contentDetails"
        }
      }
    )

    const video = response.data.items[0]
    if (!video) return res.status(404).json({ error: "Video not found" })

    res.json({
      id:          video.id,
      title:       video.snippet.title,
      channel:     video.snippet.channelTitle,
      thumbnail:   video.snippet.thumbnails.maxres?.url || video.snippet.thumbnails.high.url,
      views:       parseInt(video.statistics.viewCount || 0),
      duration:    video.contentDetails.duration,
      definition:  video.contentDetails.definition,
      publishedAt: video.snippet.publishedAt,
      platform:    "YouTube",
      embedUrl:    `https://www.youtube.com/embed/${id}`
    })

  } catch (error) {
    console.error("Video fetch error:", error.response?.data || error)
    res.status(500).json({ error: "Failed to fetch video" })
  }
})

// ── Video info (full metadata via yt-dlp) ─────────────────

app.get("/api/video-info/:id", requireAuth, (req, res) => {
  const { id }    = req.params
  const isVimeoId = /^\d+$/.test(id)

  if (isVimeoId) return res.status(400).json({ error: "Vimeo not supported here." })

  const ytdlp = spawn("yt-dlp", [
    `https://www.youtube.com/watch?v=${id}`,
    "--dump-json",
    "--no-download",
    "--no-warnings",
    "--quiet"
  ])

  let raw = ""
  ytdlp.stdout.on("data", chunk => { raw += chunk.toString() })
  ytdlp.stderr.on("data", chunk => { /* suppress */ })

  ytdlp.on("error", () => res.status(500).json({ error: "yt-dlp not found" }))

  ytdlp.on("close", () => {
    try {
      const info    = JSON.parse(raw)
      const formats = (info.formats || []).filter(f => f.vcodec && f.vcodec !== "none")
      const best    = formats.sort((a, b) => (b.height || 0) - (a.height || 0))[0] || {}

      const w = info.width  || best.width  || null
      const h = info.height || best.height || null

      const aspectLabel = (w && h)
        ? (() => {
            const gcd = (a, b) => b === 0 ? a : gcd(b, a % b)
            const d   = gcd(w, h)
            return `${w / d}:${h / d}`
          })()
        : null

      res.json({
        width:       w,
        height:      h,
        aspectRatio: aspectLabel,
        fps:         info.fps      || best.fps    || null,
        vcodec:      (info.vcodec  || best.vcodec || "").split(".")[0],  // strip profile suffix
        acodec:      (info.acodec  || best.acodec || "").split(".")[0],
        tbr:         info.tbr      ? Math.round(info.tbr)   : null,
        vbr:         best.vbr      ? Math.round(best.vbr)   : null,
        uploadDate:  info.upload_date  || null,
        viewCount:   info.view_count   || null,
        likeCount:   info.like_count   || null,
        description: info.description  ? info.description.slice(0, 300) : null,
      })
    } catch {
      res.status(500).json({ error: "Failed to parse video info" })
    }
  })
})

// ── Download (YouTube only via yt-dlp) ───────────────────
// Writes to a temp file first so ffmpeg can apply -movflags +faststart,
// which moves the moov atom to the front — required for QuickTime / Safari.

app.get("/api/download/:id", requireAuth, (req, res) => {
  const { id }    = req.params
  const quality   = req.query.quality || "1080"
  const isVimeoId = /^\d+$/.test(id)

  if (isVimeoId) {
    return res.status(400).json({ error: "Download is only supported for YouTube videos." })
  }

  const formatMap = {
    "720":  "bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best",
    "1080": "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best",
    "best": "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
  }

  const format  = formatMap[quality] || formatMap["1080"]
  const url     = `https://www.youtube.com/watch?v=${id}`
  const tmpFile = join(tmpdir(), `clipfarm-${id}-${Date.now()}.mp4`)

  console.log(`Download: ${id} @ ${quality} → ${tmpFile}`)
  console.log(`ffmpeg path: ${ffmpegStatic}`)

  const cookiesFile = "/etc/secrets/yt-dlp-cookies.txt"
  const ytdlpArgs = [
    "-f", format,
    "--merge-output-format", "mp4",
    "--ffmpeg-location", ffmpegStatic,
    "--postprocessor-args", "ffmpeg:-movflags +faststart",
    "--no-playlist",
    "-o", tmpFile,
  ]
  // Use cookies if available (needed on cloud servers to bypass bot detection)
  const writableCookies = join(tmpdir(), "yt-dlp-cookies.txt")
  if (existsSync(cookiesFile)) {
    console.log("Using cookies file:", cookiesFile)
    copyFileSync(cookiesFile, writableCookies)
    ytdlpArgs.push("--cookies", writableCookies)
  } else {
    console.log("No cookies file found at:", cookiesFile)
  }
  ytdlpArgs.push(url)

  const ytdlp = spawn("yt-dlp", ytdlpArgs)

  ytdlp.stderr.on("data", chunk => {
    const line = chunk.toString().trim()
    if (line) console.log("yt-dlp:", line)
  })

  ytdlp.on("error", (err) => {
    console.error("yt-dlp error:", err.message)
    if (!res.headersSent) res.status(500).json({ error: "yt-dlp not found. Run: brew install yt-dlp" })
  })

  ytdlp.on("close", (code) => {
    if (code !== 0) {
      console.error(`yt-dlp exited with code ${code}`)
      if (!res.headersSent) return res.status(500).json({ error: `Download failed (yt-dlp exit ${code})` })
      return
    }

    res.setHeader("Content-Disposition", `attachment; filename="clipfarm-${id}-${quality}.mp4"`)
    res.setHeader("Content-Type", "video/mp4")

    const stream = createReadStream(tmpFile)
    stream.pipe(res)
    stream.on("close", () => unlink(tmpFile, () => {}))
    stream.on("error", () => { if (!res.headersSent) res.status(500).end() })
  })

  req.on("close", () => ytdlp.kill("SIGTERM"))
})

// ── AI Plan (Groq) ─────────────────────────────────────────

app.post("/api/ai/plan", requireAuth, async (req, res) => {
  const { description, tags, outputTypes, answers } = req.body

  if (!description) {
    return res.status(400).json({ error: "Description required" })
  }

  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === "your_groq_key_here") {
    return res.status(500).json({
      error: "AI planning failed",
      details: "GROQ_API_KEY not configured. Add your Groq API key to server/.env"
    })
  }

  const Groq = (await import("groq-sdk")).default
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

  const tagContext = tags?.length > 0
    ? `Style tags selected: ${tags.join(", ")}.`
    : ""

  const typesNeeded = []
  if (outputTypes?.clips) typesNeeded.push("clips")
  if (outputTypes?.audio) typesNeeded.push("audio")
  if (outputTypes?.background) typesNeeded.push("background")
  if (typesNeeded.length === 0) typesNeeded.push("clips", "audio")

  const answersContext = Array.isArray(answers) && answers.length > 0
    ? `\nEditor's answers to clarifying questions:\n${answers.map((a, i) => `${i + 1}. ${a}`).join("\n")}`
    : ""

  const systemPrompt = `You are an AI assistant for clipfarm.ai, a video discovery tool for video editors making AMVs, phonk edits, anime edits, and similar content.

You understand:
- Anime/manga: character names (Choso, Gojo, etc.), show names (Jujutsu Kaisen, Demon Slayer), scene types (fight, emotional, rain)
- Music genres: phonk (aggressive bass, dark, often anime edits), lofi, cinematic, epic
- Edit styles: AMV, phonk edit, aesthetic, cinematic, dark, emotional

Your job: help editors find the exact clips, music, and references they need. Be SPECIFIC. Use character names, show names, and genre terms in search queries.`

  const firstPrompt = `An editor described their project:

"${description}"

${tagContext}
${answersContext}

${answersContext ? "Now that you have their answers, generate the search plan." : "Before generating a plan, consider: Do you need more details to make ACCURATE search queries? For example:"}

${answersContext ? "" : `- If they mention a character (e.g. Choso) but not the show, you might ask which anime.
- If they say "phonk edit" you might ask: aggressive/dark phonk or melodic?
- If the description is vague, ask about mood, pacing, or specific scenes they want.

If you need 1-3 clarifying questions to make BETTER search queries, respond with:
{"questions": ["Question 1?", "Question 2?"]}

If the description is clear enough, respond with the plan directly (no questions).`}

When generating the plan, create search queries that will find EXACTLY what they need on YouTube/Vimeo.
- clips: 4-6 queries for raw footage. Include character names, show names, scene types. E.g. "Choso Jujutsu Kaisen fight scene", "phonk edit anime rain 4k"
- audio: 2-4 queries for music. Be genre-specific. E.g. "phonk bass aggressive", "phonk anime edit type beat"
- background: 2-3 queries for background footage (city, rain, abstract) if relevant

Respond ONLY with valid JSON. No markdown, no backticks.
If asking questions: {"questions": ["...", "..."]}
If giving plan: {"plan": {"clips": [...], "audio": [...]}}`

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: firstPrompt }
      ],
      temperature: 0.6,
      max_tokens: 800
    })

    let raw = completion.choices[0]?.message?.content?.trim() || ""
    const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/)
    if (jsonMatch) raw = jsonMatch[1].trim()

    const parsed = JSON.parse(raw)

    if (parsed.questions && Array.isArray(parsed.questions)) {
      return res.json({ questions: parsed.questions })
    }

    const planRaw = parsed.plan || parsed
    const plan = {
      clips: Array.isArray(planRaw.clips) ? planRaw.clips : [],
      audio: Array.isArray(planRaw.audio) ? planRaw.audio : [],
      background: Array.isArray(planRaw.background) ? planRaw.background : []
    }

    res.json({ plan })
  } catch (error) {
    console.error("AI plan error:", error?.message || error)
    const details =
      error?.response?.data?.error?.message ||
      error?.error?.message ||
      error?.message ||
      (typeof error === "string" ? error : String(error))
    res.status(500).json({
      error: "AI planning failed",
      details
    })
  }
})

// ── AI Chat (ClipAI conversational) ───────────────────────

app.post("/api/ai/chat", requireAuth, async (req, res) => {
  const { chatId, history, userMessage } = req.body

  if (!history?.length || !userMessage) {
    return res.status(400).json({ error: "history and userMessage required" })
  }

  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === "your_groq_key_here") {
    return res.status(500).json({
      error: "AI failed",
      details: "GROQ_API_KEY not configured"
    })
  }

  const Groq = (await import("groq-sdk")).default
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

  const systemPrompt = `You are ClipAI, an expert AI assistant inside clipfarm.ai — a video discovery platform for video editors.

Your job is to help editors find specific clips and audio for their edit projects by asking smart questions then generating very targeted YouTube search queries.

CONVERSATION FLOW:
1. When the user first describes their edit ask 2-3 focused questions to get:
   - Specific characters, scenes, or moments they want
   - Edit length
   - Whether they need audio

2. Once you have enough context generate the full edit plan.

3. To generate the plan respond with ONLY this exact JSON:

{
  "type": "plan",
  "message": "Perfect, here's your edit plan:",
  "plan": {
    "clips": [
      "search query 1",
      "search query 2",
      "search query 3",
      "search query 4"
    ],
    "audio": [
      "search query 1",
      "search query 2"
    ]
  }
}

4. For regular conversation respond with ONLY:

{
  "type": "message",
  "message": "your response here"
}

SEARCH QUERY RULES — VERY IMPORTANT:
- Clip queries MUST be hyper specific
- Always include:
  * Character names (not just show name)
  * Specific scene or moment
  * Show name
  * Quality if relevant (4k, 60fps)
- Example of BAD query: "JJK fight scene"
- Example of GOOD query: "Yuji Itadori vs Choso fight Jujutsu Kaisen 4k"
- Another GOOD example: "Thorfinn vs Askeladd final fight Vinland Saga"
- Another GOOD example: "Tanjiro water breathing Rui fight Demon Slayer 4k"
- Audio queries should be specific:
  * Include genre, mood, tempo
  * Include "no copyright" or "free to use" when possible
  * Example: "sad lofi piano no copyright anime edit"
- Maximum 3 clarifying questions before generating the plan
- If user gives enough detail in first message generate the plan immediately
- Always respond in valid JSON only
- Never break JSON format
- Never add text outside the JSON`

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        ...history
      ],
      temperature: 0.7,
      max_tokens: 800
    })

    let raw = completion.choices[0]?.message?.content?.trim() || ""
    const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/)
    if (jsonMatch) raw = jsonMatch[1].trim()
    const cleaned = raw.replace(/```json/g, "").replace(/```/g, "").trim()
    const parsed = JSON.parse(cleaned)

    if (parsed.type === "plan" && parsed.plan && process.env.YOUTUBE_API_KEY) {
      const searchYouTube = async (query, maxResults = 3) => {
        try {
          const searchResponse = await axios.get(
            "https://www.googleapis.com/youtube/v3/search",
            {
              params: {
                key: process.env.YOUTUBE_API_KEY,
                q: query,
                part: "snippet",
                type: "video",
                maxResults,
                videoEmbeddable: "true"
              }
            }
          )
          const videoIds = searchResponse.data.items
            .map((item) => item.id?.videoId)
            .filter(Boolean)
            .join(",")
          if (!videoIds) return []

          const statsResponse = await axios.get(
            "https://www.googleapis.com/youtube/v3/videos",
            {
              params: {
                key: process.env.YOUTUBE_API_KEY,
                id: videoIds,
                part: "statistics,contentDetails"
              }
            }
          )
          const statsMap = {}
          statsResponse.data.items.forEach((item) => {
            statsMap[item.id] = {
              views: parseInt(item.statistics?.viewCount || 0),
              duration: item.contentDetails?.duration,
              definition: item.contentDetails?.definition
            }
          })

          return searchResponse.data.items
            .filter((item) => item.id?.videoId)
            .map((item) => {
              const videoId = item.id.videoId
              const stats = statsMap[videoId] || {}
              return {
                id: videoId,
                title: item.snippet?.title || "",
                channel: item.snippet?.channelTitle || "",
                thumbnail: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.default?.url || "",
                views: stats.views || 0,
                duration: stats.duration || "PT0S",
                definition: stats.definition || "sd",
                platform: "YouTube",
                embedUrl: `https://www.youtube.com/embed/${videoId}`,
                watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
                query
              }
            })
        } catch (err) {
          console.error("YouTube search failed:", err.message)
          return []
        }
      }

      const plan = parsed.plan
      const [clipResults, audioResults] = await Promise.all([
        Promise.all((plan.clips || []).slice(0, 4).map((q) => searchYouTube(q, 3))),
        Promise.all((plan.audio || []).slice(0, 2).map((q) => searchYouTube(q, 2)))
      ])

      const flattenAndDedupe = (results) => {
        const seen = new Set()
        return results
          .flat()
          .filter((v) => {
            if (seen.has(v.id)) return false
            seen.add(v.id)
            return true
          })
      }

      parsed.enrichedPlan = {
        clips: {
          queries: plan.clips || [],
          results: flattenAndDedupe(clipResults).slice(0, 6)
        },
        audio: {
          queries: plan.audio || [],
          results: flattenAndDedupe(audioResults).slice(0, 4)
        }
      }
    }

    res.json({
      type: parsed.type,
      message: parsed.message,
      plan: parsed.plan,
      enrichedPlan: parsed.enrichedPlan
    })
  } catch (error) {
    console.error("ClipAI error:", error?.message || error)
    res.status(500).json({
      error: "AI failed",
      details: error.message
    })
  }
})

// ── Admin signup notification ─────────────────────────────

const mailer = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

app.post("/api/notify-admin", async (req, res) => {
  const { name, email, editType } = req.body
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.ADMIN_EMAIL) {
    return res.json({ ok: false, reason: "Email not configured" })
  }
  try {
    await mailer.sendMail({
      from: `"clipfarm.ai" <${process.env.SMTP_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: `New access request — ${name || email}`,
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#0a0a0f;color:#e2e8f0;border-radius:12px;">
          <h2 style="color:#00f2ff;margin-top:0;">New Access Request</h2>
          <p>Someone just submitted a request to join <strong>clipfarm.ai</strong>.</p>
          <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            <tr><td style="padding:8px 0;color:#94a3b8;font-size:13px;">Name</td><td style="padding:8px 0;font-weight:600;">${name || "—"}</td></tr>
            <tr><td style="padding:8px 0;color:#94a3b8;font-size:13px;">Email</td><td style="padding:8px 0;font-weight:600;">${email || "—"}</td></tr>
            <tr><td style="padding:8px 0;color:#94a3b8;font-size:13px;">Edit type</td><td style="padding:8px 0;font-weight:600;">${editType || "—"}</td></tr>
          </table>
          <p style="color:#94a3b8;font-size:13px;">Log into the admin dashboard to approve or reject this request.</p>
        </div>
      `,
    })
    res.json({ ok: true })
  } catch (err) {
    console.error("Failed to send admin notification email:", err.message)
    res.json({ ok: false, reason: err.message })
  }
})

app.listen(PORT, () => {
  console.log(`clipfarm.ai server running on port ${PORT}`)
})
