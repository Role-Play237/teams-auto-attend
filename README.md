# Teams Auto-Attend Bot (RU) | [English](README_en.md)

Автоматический вход на занятия в Microsoft Teams под учёткой студента с управлением, сохранением расписания и уведомлениями через Telegram.

## Запуск на ПК / Linux

1. `git clone https://github.com/Role-Play237/teams-auto-attend.git && cd teams-auto-attend`
2. `npm install`
3. `cp .env.example .env` (заполните `MS_EMAIL`, `MS_PASS`, `TG_TOKEN`, `TG_CHAT_ID`)
4. `node login.js` (один раз подтвердить код 2FA в Microsoft Authenticator)
5. `node bot.js` (при запуске бот отправит уведомление в Telegram и восстановит очередь из `schedule.json`)

## Запуск на Android (Termux)

1. **Установите Ubuntu внутри Termux** (устанавливайте Termux из F-Droid или GitHub, не из Google Play):
   ```bash
   pkg update && pkg upgrade -y
   pkg install -y proot-distro
   proot-distro install ubuntu

2. **Войдите в Ubuntu и установите зависимости:**
```bash
proot-distro login ubuntu
apt update && apt install -y git nodejs npm chromium
git clone [https://github.com/Role-Play237/teams-auto-attend.git](https://github.com/Role-Play237/teams-auto-attend.git) /root/teams-bot
cd /root/teams-bot
npm install

```


3. **Настройте доступ и пройдите 2FA один раз:**
```bash
cp .env.example .env
nano .env
node login.js

```


*(В `.env` при необходимости укажите `CHROME_PATH=/usr/bin/chromium`, если системный Chromium установлен через `apt`).*

4. **Запустите бота с защитой от засыпания Android:**
Выйдите из Ubuntu (`exit`) и запускайте бота из основного окна Termux:
```bash
termux-wake-lock && proot-distro login ubuntu -- bash -c "cd /root/teams-bot && node bot.js"

```


*В шторке уведомлений Android должно появиться `Termux (wake lock held)` — это не даст системе выгрузить бота в фоне.*

## Команды Telegram

- `/url <ссылка>` — общая ссылка по умолчанию
- `/timer <ЧЧ:ММ> <длительность> [ссылка]` — добавить пару в очередь (`90`, `1.5ч`, `1ч30м`)
- `/plan` — посмотреть расписание или добавить списком (каждая пара с новой строки)
- `/del <номер>` — удалить пару из очереди
- `/join [мин] [ссылка]` — зайти сейчас
- `/test` — тестовый вход на 1 минуту
- `/autoscreen` — включить/выключить авто-скриншот при входе в комнату
- `/screen` — скриншот комнаты
- `/status` — статус, время бота и очередь
- `/stop` — выйти и очистить очередь
