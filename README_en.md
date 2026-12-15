# Teams Auto-Attend Bot (EN) | [Русский](README.md)

Automated Microsoft Teams meeting attendance under an authenticated student account with persistent scheduling and Telegram notifications.

## Setup

1. `npm install`
2. `cp .env.example .env` (fill in `MS_EMAIL`, `MS_PASS`, `TG_TOKEN`, `TG_CHAT_ID`)
3. `node login_en.js` (complete 2FA in Microsoft Authenticator once)
4. `node bot_en.js` (sends a startup message to Telegram and restores saved classes from `schedule.json`)

## Telegram Commands

- `/url <link>` — set default meeting URL
- `/timer <HH:MM> <duration> [link]` — schedule a class (`90`, `1.5h`, `1h30m`)
- `/plan` — view schedule or batch-add classes (one per line)
- `/del <number>` — remove a class from the queue
- `/join [min] [link]` — join immediately
- `/test` — quick 1-minute test join
- `/autoscreen` — toggle automatic screenshot upon joining
- `/screen` — take a room screenshot now
- `/status` — view status, bot clock, and queue
- `/stop` — leave meeting and clear queue
