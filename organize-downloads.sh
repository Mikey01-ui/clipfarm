#!/bin/bash
# Organize Downloads folder by file type

DOWNLOADS="/Users/milton/Downloads"
cd "$DOWNLOADS"

# Create folders
mkdir -p Documents Images Videos Apps Web Other

# Documents
for ext in docx pdf pptx doc xlsx; do
  for f in *."$ext" 2>/dev/null; do [ -f "$f" ] && mv "$f" Documents/; done
done

# Images
for ext in jpeg jpg png gif webp heic; do
  for f in *."$ext" *."${ext^^}" 2>/dev/null; do [ -f "$f" ] && mv "$f" Images/; done
done

# Videos
for ext in mp4 mov m4v avi webm MP4 MOV; do
  for f in *."$ext" 2>/dev/null; do [ -f "$f" ] && mv "$f" Videos/; done
done

# Apps
for ext in dmg pkg app; do
  for f in *."$ext" 2>/dev/null; do [ -f "$f" ] && mv "$f" Apps/; done
done

# Web
for ext in html htm; do
  for f in *."$ext" 2>/dev/null; do [ -f "$f" ] && mv "$f" Web/; done
done

# Other (remaining loose files, skip hidden and folders)
for f in *; do
  [ -f "$f" ] && [ "${f:0:1}" != "." ] && mv "$f" Other/ 2>/dev/null
done

echo "Done! Downloads organized into: Documents, Images, Videos, Apps, Web, Other"
