require("./env");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const TOKEN = process.env.TG_TOKEN;
const CHAT = String(process.env.TG_CHAT_ID || "");
if (!TOKEN || !CHAT) {
  console.error("Set TG_TOKEN & TG_CHAT_ID");
  process.exit(1);
}

const API = `https://api.telegram.org/bot${TOKEN}`;
const SCHED_FILE = path.join(__dirname, "schedule.json");
const startedAt = Date.now();

let offset = 0;
let proc = null;
let info = null;
let queue = [];
let nid = 1;
let logs = [];
let autoScreen = true;

const send = (t) =>
  fetch(`${API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: CHAT, text: t }),
  }).catch(() => {});

async function photo(fp, cap) {
  if (!fs.existsSync(fp)) return send("Скриншота ещё нет.");
  const f = new FormData();
  f.append("chat_id", CHAT);
  if (cap) f.append("caption", cap);
  f.append("photo", new Blob([fs.readFileSync(fp)]), path.basename(fp));
  await fetch(`${API}/sendPhoto`, { method: "POST", body: f }).catch(() => {});
}

const nowStr = () =>
  new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

const dur = (r) => {
  if (!r) return null;
  const s = r.toLowerCase().replace(/,/g, ".");
  if (/^\d+$/.test(s)) return Number(s);
  const m = s.match(/^(?:(\d+(?:\.\d+)?)[чh])?(?:(\d+)[мm])?$/);
  return m && (m[1] || m[2]) ? Math.round(Number(m[1] || 0) * 60 + Number(m[2] || 0)) : null;
};

const getUrl = (s) => (s && s.match(/https?:\/\/[^\s\]\)]+/))?.[0] || "";

function saveQ() {
  try {
    const data = queue.map(({ hhmm, mins, url }) => ({ hhmm, mins, url }));
    fs.writeFileSync(SCHED_FILE, JSON.stringify({ autoScreen, items: data }, null, 2));
  } catch (e) {}
}

function runJoin(mins = 45, url = "", lbl = "") {
  if (proc) {
    try { proc.kill("SIGTERM"); } catch (e) {}
    proc = null;
  }
  logs = [];
  info = lbl || `${mins} мин`;
  send(`▶️ Запускаю Teams (${info})...`);
  const env = { ...process.env, HOLD_MINUTES: String(mins) };
  if (url) env.MEETING_URL = url;
  const p = spawn("node", [path.join(__dirname, "join.js")], { env });
  proc = p;

  p.stdout.on("data", (d) => {
    const l = d.toString().trim();
    if (!l) return;
    console.log(l);
    logs.push(l);
    if (logs.length > 15) logs.shift();
    if (l.includes("[5]")) send(l);
    if (l.includes("[7]")) {
      send(l);
      if (autoScreen) {
        setTimeout(() => photo(path.join(__dirname, "joined.png"), `В комнате (${info})`), 1500);
      }
    }
  });

  p.on("close", (c) => {
    if (proc === p) {
      proc = null;
      info = null;
    }
    send(`⏹ Завершено (code ${c}). В очереди: ${queue.length}`);
  });
}

function addQ(hhmm, mins, url = "", skipSave = false) {
  const m = hhmm.match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m) return null;
  const now = new Date();
  const t = new Date(now);
  t.setHours(Number(m[1]), Number(m[2]), 0, 0);
  if (t <= now) t.setDate(t.getDate() + 1);
  const id = nid++;
  const nt = `${m[1].padStart(2, "0")}:${m[2]}`;
  const it = { id, ms: t.getTime(), hhmm: nt, mins, url, tm: null };
  it.tm = setTimeout(() => {
    queue = queue.filter((q) => q.id !== id);
    saveQ();
    runJoin(it.mins, it.url, `${it.hhmm} (${it.mins} мин)`);
  }, it.ms - now.getTime());
  queue.push(it);
  queue.sort((a, b) => a.ms - b.ms);
  if (!skipSave) saveQ();
  return it;
}

function loadQ() {
  if (!fs.existsSync(SCHED_FILE)) return;
  try {
    const raw = JSON.parse(fs.readFileSync(SCHED_FILE, "utf8"));
    if (typeof raw.autoScreen === "boolean") autoScreen = raw.autoScreen;
    if (Array.isArray(raw.items)) {
      raw.items.forEach((x) => addQ(x.hhmm, x.mins, x.url || "", true));
    }
  } catch (e) {}
}

const fmtQ = () =>
  queue.length
    ? queue.map((q, i) => `${i + 1}. #${q.id} — ${q.hhmm} (${q.mins} мин)${q.url ? " [своя ссылка]" : ""}`).join("\n")
    : "Расписание пусто.";

async function cmd(txt) {
  const ls = txt.trim().split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  const ps = ls[0].split(/\s+/);
  const c = ps[0].toLowerCase();

  if (c === "/start" || c === "/help") {
    return send(
      "Команды бота:\n" +
      "/url <ссылка> — ссылка по умолчанию\n" +
      "/join [мин] [ссылка] — зайти сейчас\n" +
      "/test — тестовый вход на 1 минуту\n" +
      "/timer <ЧЧ:ММ> <длит> [ссылка] — добавить пару\n" +
      "/plan — посмотреть или задать список пар\n" +
      "/del <номер> — удалить пару из очереди\n" +
      "/autoscreen — авто-скриншот при входе\n" +
      "/screen — скриншот комнаты сейчас\n" +
      "/status — статус, время и очередь\n" +
      "/stop — выйти и очистить очередь"
    );
  }
  if (c === "/url") {
    const u = getUrl(ps[1]);
    if (!u) return send("Неверная ссылка.");
    fs.writeFileSync(path.join(__dirname, "url.txt"), u + "\n");
    return send("Ссылка по умолчанию сохранена.");
  }
  if (c === "/test") return runJoin(1, getUrl(ps[1]), "Тест (1 мин)");
  if (c === "/join") return runJoin(dur(ps[1]) || 45, getUrl(ps[2]));
  if (c === "/timer") {
    const m = dur(ps[2]);
    const it = m > 0 ? addQ(ps[1], m, getUrl(ps[3])) : null;
    return it
      ? send(`Добавлено: ${it.hhmm} (${it.mins} мин)\n\n${fmtQ()}`)
      : send("Формат: /timer 06:55 90 [ссылка]");
  }
  if (c === "/plan") {
    if (ls.length === 1) {
      return send(`${fmtQ()}\n\nПример:\n/plan\n06:55 45\n13:30 150 https://...`);
    }
    let n = 0;
    for (let i = 1; i < ls.length; i++) {
      const p = ls[i].split(/\s+/);
      const m = dur(p[1]);
      if (p[0] && m > 0 && addQ(p[0], m, getUrl(p[2]), true)) n++;
    }
    saveQ();
    return send(`Добавлено пар: ${n}\n\n${fmtQ()}`);
  }
  if (c === "/del") {
    const idx = Number(ps[1]) - 1;
    if (isNaN(idx) || idx < 0 || idx >= queue.length) return send(fmtQ());
    const r = queue.splice(idx, 1)[0];
    clearTimeout(r.tm);
    saveQ();
    return send(`Удалено: ${r.hhmm}\n\n${fmtQ()}`);
  }
  if (c === "/autoscreen") {
    autoScreen = !autoScreen;
    saveQ();
    return send(`Авто-скриншот при входе: ${autoScreen ? "ВКЛ" : "ВЫКЛ"}`);
  }
  if (c === "/screen") return photo(path.join(__dirname, "joined.png"), "Teams");
  if (c === "/status") {
    const upMin = Math.floor((Date.now() - startedAt) / 60000);
    return send(
      `Статус: ${proc ? info : "Ожидание"}\n` +
      `Время бота: ${nowStr()} (аптайм: ${upMin} мин)\n` +
      `Авто-скриншот: ${autoScreen ? "ВКЛ" : "ВЫКЛ"}\n\n` +
      `${fmtQ()}` +
      (logs.length ? `\n\nПоследние логи:\n${logs.slice(-5).join("\n")}` : "")
    );
  }
  if (c === "/stop") {
    queue.forEach((q) => clearTimeout(q.tm));
    queue = [];
    saveQ();
    if (proc) {
      try { proc.kill("SIGTERM"); } catch (e) {}
      proc = null;
      info = null;
    }
    return send("Остановлено, очередь очищена.");
  }
}

(async () => {
  loadQ();
  console.log("Bot started at", nowStr());
  await send(
    `✅ Бот запущен и работает!\n` +
    `🕒 Время: ${nowStr()}\n` +
    `📸 Авто-скриншот: ${autoScreen ? "ВКЛ" : "ВЫКЛ"}\n\n` +
    `${fmtQ()}`
  );

  while (true) {
    try {
      const r = await fetch(`${API}/getUpdates?timeout=30&offset=${offset}`);
      const d = await r.json();
      if (d.ok) {
        for (const u of d.result) {
          offset = u.update_id + 1;
          if (u.message?.text && String(u.message.chat.id) === CHAT) {
            await cmd(u.message.text);
          }
        }
      }
    } catch (e) {
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
})();
