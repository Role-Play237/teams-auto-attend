# Teams Auto-Attend Bot (EN) | [Русский](README.md)

Automated Microsoft Teams meeting attendance under an authenticated account with a sequential Telegram scheduler.

## Setup
1. `npm install`
2. `cp .env.example .env` (fill in `MS_EMAIL`, `MS_PASS`, `TG_TOKEN`, `TG_CHAT_ID`)
3. `node login_en.js` (approve 2FA code once in Authenticator)
4. `node bot_en.js`

## Telegram Commands
- `/url <link>` — set default meeting URL
- `/timer <HH:MM> <duration> [link]` — add a class to queue (`90`, `1.5h`, `1h30m`)
- `/plan` — view schedule or batch-add classes (one per line)
- `/del <number>` — remove item from queue
- `/join [min]` — join immediately
- `/screen` — receive room screenshot
- `/status` — check status & queue
- `/stop` — leave & clear queue
