# Choso Bot – Setup

Your WhatsApp bot is running on the Ubuntu server.

---

## Rename bot to Choso

Replaces all "Knight Bot", "KnightBot-MD", "Mr Unique Hacker" → "Choso bot" / "Choso".

**Option A – Copy script from Mac, then run:**
```bash
# From Mac:
scp /Users/milton/CascadeProjects/clipfarm-ai/rename-bot-to-choso.sh choso@192.168.1.50:~/

# On server:
cd ~/knightbot && bash ~/rename-bot-to-choso.sh
```

**Option B – Create script on server** (paste the contents of `rename-bot-to-choso.sh`):
```bash
nano ~/rename-bot-to-choso.sh
# Paste script, save (Ctrl+O, Ctrl+X)
chmod +x ~/rename-bot-to-choso.sh
cd ~/knightbot && bash ~/rename-bot-to-choso.sh
```

---

---

## Start with pairing code (first time or re-auth)

```bash
cd ~/knightbot   # or ~/Knightbot-MD – wherever you cloned it
node index.js --pairing-code
```

When prompted, enter your number: `2348161565148` (no + or spaces).

Enter the pairing code in WhatsApp → Settings → Linked Devices → Link a Device.

---

## Run with PM2 (keeps running after disconnect)

```bash
cd ~/knightbot
pm2 start index.js --name knightbot
pm2 save
pm2 startup   # run the sudo command it prints
```

---

## Fix "Bot Connected Successfully!" spamming

If the connection message spams every ~10 seconds (reconnect loop):

```bash
cd ~/knightbot
bash ~/fix-connection-spam.sh
```

(Copy script from Mac: `scp fix-connection-spam.sh choso@192.168.1.50:~/`)

---

## If you get 515 / "Connection closed" loops

1. Stop the bot: `pm2 stop knightbot`
2. Clear session: `rm -rf ~/knightbot/session`
3. Unlink device in WhatsApp → Linked Devices
4. Start again with pairing code: `node index.js --pairing-code`
5. After it connects, add to PM2: `pm2 start index.js --name knightbot`

---

## Useful commands

| Command | Description |
|---------|-------------|
| `pm2 list` | List running processes |
| `pm2 logs knightbot` | View bot logs |
| `pm2 restart knightbot` | Restart the bot |
| `pm2 stop knightbot` | Stop the bot |
