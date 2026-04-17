# Clip Farm backend - Node + yt-dlp + ffmpeg
FROM node:20-slim

# Install yt-dlp standalone binary (no Python needed; ffmpeg from ffmpeg-static)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    ca-certificates \
    && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux -o /usr/local/bin/yt-dlp \
    && chmod +x /usr/local/bin/yt-dlp \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Optional: mount cookies for YouTube (e.g. /etc/secrets/yt-dlp-cookies.txt)
# Use a volume or bind mount at runtime if needed

EXPOSE 3001
CMD ["node", "index.js"]
