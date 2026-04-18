#!/bin/bash
# Replace ALL Knight Bot / Mr Unique Hacker → Choso bot / Choso
# Run ON YOUR UBUNTU SERVER: cd ~/knightbot && bash rename-bot-to-choso.sh

set -e

cd "${1:-$HOME/knightbot}"

echo "Replacing Knight Bot & Mr Unique Hacker → Choso in: $(pwd)"
echo ""

# All replacement patterns
SED_ARGS=(
  -e 's/KnightBot-MD/Choso bot/g'
  -e 's/KnightBot MD/Choso bot/g'
  -e 's/KNIGHT BOT/Choso/g'
  -e 's/Knight Bot/Choso bot/g'
  -e 's/Knight bot/Choso bot/g'
  -e 's/MR UNIQUE HACKER/Choso/g'
  -e 's/Mr Unique Hacker/Choso/g'
  -e 's/Mr unique hacker/Choso/g'
  -e 's/mrunqiuehacker/Choso/g'
  -e 's/mruniquehacker/Choso/g'
  -e "s/botOwner: 'Professor'/botOwner: 'Choso'/g"
  -e 's/𝐊𝐧𝐢𝐠𝐡𝐭𝐁𝐨𝐭-𝐌𝐃/Choso bot/g'
)

# Replace in all .js, .json, .md files (exclude node_modules)
find . -type f \( -name "*.js" -o -name "*.json" -o -name "*.md" \) ! -path "./node_modules/*" ! -path "./.git/*" 2>/dev/null | while read -r file; do
  if grep -lqE "KnightBot|Knight bot|KNIGHT BOT|MR UNIQUE HACKER|Mr Unique Hacker|mrunqiuehacker|mruniquehacker|Professor|𝐊𝐧𝐢𝐠𝐡𝐭" "$file" 2>/dev/null; then
    echo "Editing: $file"
    sed -i.bak "${SED_ARGS[@]}" "$file"
    rm -f "${file}.bak"
  fi
done

# Ensure ping.js is fixed (Unicode bold chars)
if [ -f "commands/ping.js" ]; then
  echo "Editing: commands/ping.js"
  sed -i.bak "${SED_ARGS[@]}" commands/ping.js 2>/dev/null || true
  rm -f commands/ping.js.bak
fi

echo ""
echo "Done! Restarting knightbot..."
pm2 restart knightbot
echo "Bot restarted."
