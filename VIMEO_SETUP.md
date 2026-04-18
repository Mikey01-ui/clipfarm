# Vimeo Setup — clipfarm.ai

## Step 1: Create Vimeo App
1. Go to https://developer.vimeo.com
2. Sign up or log in
3. Click **Create App**
4. App name: `clipfarm-ai`
5. App description: `Private video discovery tool for editors`
6. App URL: `http://localhost:5173`

## Step 2: Get Access Token
1. Go to your app settings
2. Click **Generate Access Token**
3. Select scopes: `public`, `video_files`
4. Copy the access token

## Step 3: Add to ENV
Add this line to `server/.env`:
```
VIMEO_ACCESS_TOKEN=your_token_here
```

## Step 4: Restart Server
```bash
# Kill existing server then:
node server/index.js
```

---

## Notes
- The Vimeo free tier rate limit is **100 requests/hour**.
- Vimeo video IDs are **numeric** (e.g. `123456789`), which is how the app distinguishes them from YouTube IDs.
- The `filter: "CC"` param in the search returns Creative Commons licensed videos for safety.
  Remove it or change to `"public"` if you want all public Vimeo videos.
