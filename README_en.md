# Teams Auto-Attend Bot (EN) | [Русский](README.md)

Automated Microsoft Teams meeting attendance under an authenticated student account with persistent scheduling and Telegram notifications.

## Setup on PC / Linux

1. `git clone https://github.com/Role-Play237/teams-auto-attend.git && cd teams-auto-attend`
2. `npm install`
3. `cp .env.example .env` (fill in `MS_EMAIL`, `MS_PASS`, `TG_TOKEN`, `TG_CHAT_ID`)
4. `node login_en.js` (complete 2FA in Microsoft Authenticator once)
5. `node bot_en.js` (sends a startup notification to Telegram and restores saved classes from `schedule.json`)

## Setup on Android (Termux)

1. **Install Ubuntu inside Termux** (install Termux from F-Droid or GitHub, not Google Play):
   ```bash
   pkg update && pkg upgrade -y
   pkg install -y proot-distro
   proot-distro install ubuntu

2. **Log in to Ubuntu and install dependencies:**
```bash
proot-distro login ubuntu
apt update && apt install -y git nodejs npm chromium
git clone [https://github.com/Role-Play237/teams-auto-attend.git](https://github.com/Role-Play237/teams-auto-attend.git) /root/teams-bot
cd /root/teams-bot
npm install

```


3. **Configure credentials and complete 2FA once:**
```bash
cp .env.example .env
nano .env
node login_en.js

```


*(If using system Chromium installed via `apt`, set `CHROME_PATH=/usr/bin/chromium` in `.env`.)*
4. **Run the bot with Android sleep protection:**
Exit Ubuntu (`exit`) and launch the bot from the main Termux shell:
```bash
termux-wake-lock && proot-distro login ubuntu -- bash -c "cd /root/teams-bot && node bot_en.js"

```


*Ensure `Termux (wake lock held)` appears in your Android notification shade so the system does not suspend the process in the background.*

## Telegram Commands

* `/url <link>` — set default meeting URL
* `/timer <HH:MM> <duration> [link]` — schedule a class (`90`, `1.5h`, `1h30m`)
* `/plan` — view schedule or batch-add classes (one per line)
* `/del <number>` — remove a class from the queue
* `/join [min] [link]` — join immediately
* `/test` — quick 1-minute test join
* `/autoscreen` — toggle automatic screenshot upon joining
* `/screen` — take a room screenshot now
* `/status` — view status, bot clock, and queue
* `/stop` — leave meeting and clear queue

```

```
