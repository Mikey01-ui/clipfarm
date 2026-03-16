#!/bin/bash
# Fix: Stop "Bot Connected Successfully!" from spamming on every reconnect
# Run on server: cd ~/knightbot && bash fix-connection-spam.sh

cd "${1:-$HOME/knightbot}"
FILE="index.js"

[ ! -f "$FILE" ] && echo "Error: index.js not found" && exit 1
cp "$FILE" "${FILE}.bak"

# Replace: only send connection message once per process
# Add flag and wrap the send in if (!hasSentConnectionMsg)
python3 << 'PY'
c = open("index.js").read()

if "hasSentConnectionMsg" in c:
    print("Already patched")
    exit(0)

# Add flag
c = c.replace(
    'const pairingCode = !!phoneNumber || process.argv.includes("--pairing-code")',
    'const pairingCode = !!phoneNumber || process.argv.includes("--pairing-code")\nlet hasSentConnectionMsg = false'
)

# Wrap send in condition - add "if (!hasSentConnectionMsg) {" before sendMessage
c = c.replace(
    "const botNumber = XeonBotInc.user.id.split(':')[0] + '@s.whatsapp.net';\n await XeonBotInc.sendMessage(botNumber, {",
    "const botNumber = XeonBotInc.user.id.split(':')[0] + '@s.whatsapp.net';\n if (!hasSentConnectionMsg) { await XeonBotInc.sendMessage(botNumber, {"
)

# Add "hasSentConnectionMsg = true; }" after the sendMessage's "});"
# Match: });  followed by } catch
import re
c = re.sub(
    r"(\}\s*\)\s*;\s*)\n(\s*\}\s*catch\s*\(error\)\s*{\s*\n\s*console\.error\('Error sending connection message:)",
    r"\1\n hasSentConnectionMsg = true; }\n\2",
    c, count=1
)

open("index.js", "w").write(c)
print("Patched: connection message sends once per restart")
PY

pm2 restart knightbot
echo "Done."
