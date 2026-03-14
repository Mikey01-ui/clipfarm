import express from "express"
import cors from "cors"
import { spawn } from "child_process"
import { createReadStream, unlink } from "fs"
import { tmpdir } from "os"
import { join } from "path"

const app  = express()
const PORT = process.env.PORT || 3002

app.use(cors({ origin: "*" }))
app.use(express.json())

app.get("/api/download/:id", (req, res) => {
  const { id }  = req.params
  const quality = req.query.quality || "1080"

  const formatMap = {
    "720":  "bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best",
    "1080": "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best",
    "best": "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
  }

  const format  = formatMap[quality] || formatMap["1080"]
  const url     = `https://www.youtube.com/watch?v=${id}`
  const tmpFile = join(tmpdir(), `clipfarm-${id}-${Date.now()}.mp4`)

  console.log(`Download: ${id} @ ${quality}`)

  const ytdlp = spawn("yt-dlp", [
    "-f", format,
    "--merge-output-format", "mp4",
    "--postprocessor-args", "ffmpeg:-movflags +faststart",
    "--no-playlist",
    "-o", tmpFile,
    url
  ])

  ytdlp.stderr.on("data", chunk => {
    const line = chunk.toString().trim()
    if (line) console.log("yt-dlp:", line)
  })

  ytdlp.on("error", (err) => {
    console.error("yt-dlp error:", err.message)
    if (!res.headersSent) res.status(500).json({ error: "yt-dlp not found" })
  })

  ytdlp.on("close", (code) => {
    if (code !== 0) {
      console.error(`yt-dlp exited ${code}`)
      if (!res.headersSent) res.status(500).json({ error: `Download failed (exit ${code})` })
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

app.get("/health", (_, res) => res.json({ ok: true }))

app.listen(PORT, () => console.log(`clipfarm download server running on port ${PORT}`))
