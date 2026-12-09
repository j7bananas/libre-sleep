/* ============================================================
   Libre Sleep — Nocturne v2 · prototype logic
   Everything is local: localStorage + WebAudio. No network.
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const pad = (n) => String(n).padStart(2, "0");
  const KEY = "libresleep.v3";
  const HISTORY_DAYS = 182; // ~6 months, kept as a cache

  /* ---------------- dates ---------------- */
  const todayISO = (offset = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };

  const shortDate = (iso) => {
    const d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" }).replace(/\./g, "");
  };

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const clock12 = (date = new Date()) => {
    const h = date.getHours();
    return `${h % 12 || 12}:${pad(date.getMinutes())} ${h >= 12 ? "PM" : "AM"}`;
  };

  const to12 = (time) => {
    const [h, m] = String(time).split(":").map(Number);
    return {
      h12: h % 12 || 12,
      minute: m,
      mer: h >= 12 ? "PM" : "AM",
      full: `${h % 12 || 12}:${pad(m)} ${h >= 12 ? "PM" : "AM"}`
    };
  };

  const greetingText = () => {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return "Buenos días";
    if (h >= 12 && h < 20) return "Buenas tardes";
    return "Buenas noches";
  };

  const DAY_NAMES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

  /* ---------------- demo data ---------------- */
  const stagesFor = (q, i) => {
    const deep = clamp(Math.round(14 + (q - 60) * 0.32 + (i % 3)), 10, 28);
    const rem = clamp(Math.round(19 + (q - 60) * 0.2 + (i % 2)), 14, 27);
    const awake = clamp(Math.round(9 - (q - 60) * 0.12 + (i % 2)), 4, 12);
    return { deep, rem, awake, light: 100 - deep - rem - awake };
  };

  const seedNights = () => {
    const base = [
      [438, 88, 3, 24], [402, 74, 5, 33], [461, 91, 2, 21], [389, 66, 7, 41],
      [447, 83, 4, 28], [421, 79, 4, 30], [472, 93, 2, 19], [396, 71, 6, 37],
      [433, 85, 3, 26], [410, 77, 5, 32], [455, 89, 3, 23], [383, 64, 8, 44]
    ];
    return base.map(([durMin, quality, wakes, noise], i) => ({
      id: "n" + i,
      date: todayISO(-(i + 1)),
      durMin, quality, wakes, noise,
      stages: stagesFor(quality, i),
      note: i === 0 ? "Cena ligera y sin pantallas después de las 22:30." : "",
      tags: i === 0 ? ["Ejercicio"] : [],
      simulated: true
    }));
  };

  const demoAlarms = () => [
    { id: "a1", time: "07:30", label: "Trabajo", days: [1, 2, 3, 4, 5], smart: 30, snooze: 9, challenge: "none", enabled: true },
    { id: "a2", time: "09:00", label: "Fin de semana", days: [0, 6], smart: 15, snooze: 10, challenge: "math", enabled: true },
    { id: "a3", time: "06:45", label: "Entreno", days: [2, 4], smart: 0, snooze: 5, challenge: "shake", enabled: false }
  ];

  const defaults = () => ({
    version: 3,
    profile: { name: "", onboarded: false },
    alarms: [],
    nights: [],
    sounds: { vol: 55 },
    settings: { reduceMotion: false, keepAwake: false, summary: true }
  });

  /* ---------------- load / normalise ---------------- */
  const normalizeNights = (nights) => (Array.isArray(nights) ? nights : [])
    .filter((n) => n && typeof n.date === "string" && Number.isFinite(Number(n.durMin)))
    .map((n, i) => {
      const quality = clamp(Math.round(Number(n.quality) || 75), 1, 100);
      const stages = n.stages && ["deep", "light", "rem", "awake"].every((k) => Number.isFinite(Number(n.stages[k])))
        ? {
            deep: clamp(Number(n.stages.deep), 0, 100),
            light: clamp(Number(n.stages.light), 0, 100),
            rem: clamp(Number(n.stages.rem), 0, 100),
            awake: clamp(Number(n.stages.awake), 0, 100)
          }
        : stagesFor(quality, i);
      return {
        id: n.id || "n" + n.date + i,
        date: n.date,
        durMin: clamp(Math.round(Number(n.durMin)), 1, 1440),
        quality,
        wakes: clamp(Math.round(Number(n.wakes) || 0), 0, 30),
        noise: clamp(Math.round(Number(n.noise) || 28), 0, 120),
        stages,
        note: typeof n.note === "string" ? n.note : "",
        tags: Array.isArray(n.tags) ? n.tags.filter((t) => typeof t === "string").slice(0, 6) : [],
        simulated: Boolean(n.simulated)
      };
    });

  const normalizeState = (raw) => {
    const base = defaults();
    if (!raw || typeof raw !== "object") return base;
    return {
      version: 3,
      profile: {
        name: String(raw.profile?.name || "").slice(0, 28),
        onboarded: Boolean(raw.profile?.onboarded)
      },
      alarms: (Array.isArray(raw.alarms) ? raw.alarms : [])
        .filter((a) => a && /^\d{2}:\d{2}$/.test(String(a.time || "")))
        .map((a) => ({
          id: String(a.id || "a" + Math.random()),
          time: String(a.time),
          label: String(a.label || "Alarma").slice(0, 28),
          days: Array.isArray(a.days) ? a.days.map(Number).filter((d) => d >= 0 && d <= 6) : [],
          smart: Number(a.smart) || 0,
          snooze: Number(a.snooze) || 0,
          challenge: String(a.challenge || "none"),
          enabled: Boolean(a.enabled)
        })),
      nights: normalizeNights(raw.nights),
      sounds: { vol: clamp(Number(raw.sounds?.vol ?? base.sounds.vol), 0, 100) },
      settings: { ...base.settings, ...(raw.settings && typeof raw.settings === "object" ? raw.settings : {}) }
    };
  };

  let state;
  try {
    state = normalizeState(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    state = defaults();
  }

  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  };

  const purgeOldNights = () => {
    const cutoff = todayISO(-HISTORY_DAYS);
    const before = state.nights.length;
    state.nights = state.nights.filter((n) => n.date >= cutoff);
    return before - state.nights.length;
  };

  /* ---------------- toast ---------------- */
  let toastTimer = null;
  const toast = (msg, actionLabel, onAction) => {
    const t = $("#toast");
    t.innerHTML = "";
    const span = document.createElement("span");
    span.textContent = msg;
    t.append(span);
    if (actionLabel) {
      const b = document.createElement("button");
      b.className = "linkbtn";
      b.style.margin = "0 0 0 auto";
      b.textContent = actionLabel;
      b.addEventListener("click", () => { hideToast(); onAction && onAction(); });
      t.append(b);
    }
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 3400);
  };
  const hideToast = () => { const t = $("#toast"); if (t) t.hidden = true; };

  /* ---------------- navigation ---------------- */
  const screens = $$(".screen");
  const navButtons = $$("#tabbar button, #jump button");
  let currentScreen = "home";

  const switchScreen = (name) => {
    if (!["home", "sleep", "alarms", "sounds", "data"].includes(name)) return;
    currentScreen = name;
    screens.forEach((s) => s.classList.toggle("active", s.dataset.screen === name));
    navButtons.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.go === name)));
    const sc = $(`.screen[data-screen="${name}"]`);
    if (sc) sc.scrollTop = 0;
    if (name === "data") { renderHistory(); renderInsights(); }
  };
  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) switchScreen(go.dataset.go);
    if (e.target.closest("[data-close-sheet]")) closeSheets();
    if (e.target.closest("[data-close-modal]")) closeSummary();
  });

  /* ---------------- clock / greeting ---------------- */
  const paintGreeting = () => {
    const name = (state.profile.name || "").trim();
    $("#greetTime").textContent = greetingText() + (name ? "," : "");
    const em = $("#greetName");
    em.textContent = name;
    em.hidden = !name;
  };

  const tickClock = () => {
    const now = new Date();
    $("#sbTime").textContent = clock12(now);
    paintGreeting();
    let dateTxt = now.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" });
    dateTxt = dateTxt.replace(/\./g, "").replace(/,\s*/g, " ");
    const el = $("#todayLabel");
    if (el) el.textContent = `${cap(dateTxt)} · ${clock12(now)}`;
  };

  /* ---------------- alarms ---------------- */
  const daysText = (days) => {
    const d = [...new Set(days)].sort((a, b) => a - b);
    if (!d.length) return "Sin días";
    if (d.length === 7) return "Todos los días";
    if (d.join() === "0,6") return "Fin de semana";
    if (d.join() === "1,2,3,4,5") return "Lun–Vie";
    if (d.length <= 3) return d.map((x) => DAY_NAMES[x]).join(" · ");
    return d.map((x) => DAY_NAMES[x][0] + (x === 0 ? "o" : x === 3 ? "é" : "")).join(" ");
  };

  const nextOccurrence = (alarm) => {
    const now = new Date();
    for (let i = 0; i < 8; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      if (!alarm.days.includes(d.getDay())) continue;
      const [h, m] = alarm.time.split(":").map(Number);
      d.setHours(h, m, 0, 0);
      const start = d.getTime() - alarm.smart * 60000;
      if (start > now.getTime()) return d;
    }
    return null;
  };

  const nextAlarm = () => {
    const list = state.alarms
      .filter((a) => a.enabled && a.days.length)
      .map((a) => ({ alarm: a, when: nextOccurrence(a) }))
      .filter((x) => x.when)
      .sort((a, b) => a.when - b.when);
    return list[0] || null;
  };

  const humanCountdown = (ms) => {
    const mins = Math.max(0, Math.round(ms / 60000));
    if (mins <= 0) return "ahora mismo";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h <= 0) return `en ${m} min`;
    return `en ${h} h ${pad(m)} min`;
  };

  const renderHome = () => {
    const next = nextAlarm();
    if (next) {
      const t = to12(next.alarm.time);
      $("#nextAlarmTime").textContent = `${t.h12}:${pad(t.minute)}`;
      const mer = $("#nextAlarmMer");
      mer.textContent = t.mer;
      mer.hidden = false;
      $("#nextAlarmIn").textContent = humanCountdown(next.when - Date.now());
      const bits = [next.alarm.label || "Alarma", daysText(next.alarm.days)];
      bits.push(next.alarm.smart ? `ventana ${next.alarm.smart} min` : "hora exacta");
      $("#nextAlarmMeta").textContent = bits.join(" · ");
    } else {
      $("#nextAlarmTime").textContent = "—:—";
      $("#nextAlarmMer").hidden = true;
      $("#nextAlarmIn").textContent = "sin alarma activa";
      $("#nextAlarmMeta").textContent = "Activa o crea una alarma para esta noche";
    }

    const nights = [...state.nights].sort((a, b) => b.date.localeCompare(a.date));
    const last = nights[0];
    const label = $("#lastNightLabel");
    const verdict = $("#lastNightVerdict");
    if (last) {
      $("#lastNightDuration").textContent = `${Math.floor(last.durMin / 60)} h ${pad(last.durMin % 60)}`;
      $("#lastNightMeta").textContent = `Calidad ${last.quality} · ${last.wakes} despertares`;
      verdict.textContent = last.quality >= 82 ? "Bien" : last.quality >= 70 ? "Regular" : "Floja";
      verdict.hidden = false;
      $("#lastNightHypno").innerHTML = hypnoBars(last, 26);
      label.textContent = last.date === todayISO(0) ? "Esta noche"
        : last.date === todayISO(-1) ? "Anoche" : "Última noche";
    } else {
      $("#lastNightDuration").textContent = "—";
      $("#lastNightMeta").textContent = "Aún no hay noches registradas";
      verdict.hidden = true;
      $("#lastNightHypno").innerHTML = "";
      label.textContent = "Anoche";
    }

    let streak = 0;
    const set = new Set(nights.map((n) => n.date));
    for (let i = 1; i < 366; i++) {
      if (set.has(todayISO(-i))) streak++;
      else break;
    }
    $("#streakDays").textContent = streak;

    const recent7 = nights.filter((n) => n.date >= todayISO(-6)).length;
    $("#streakMeta").textContent = recent7
      ? `Constancia ${Math.min(100, Math.round((recent7 / 7) * 100))} %`
      : "Empieza esta noche";

    const week = nights.slice(0, 7).reverse();
    const durs = week.map((n) => n.durMin);
    const lo = Math.min(...durs, 360), hi = Math.max(...durs, 480);
    $("#weekBars").innerHTML = week
      .map((n, i) => {
        const pct = 34 + Math.round(((n.durMin - lo) / Math.max(1, hi - lo)) * 66);
        return `<i style="height:${pct}%;animation-delay:${i * 45}ms" title="${shortDate(n.date)} · ${Math.round(n.durMin / 60 * 10) / 10} h"></i>`;
      })
      .join("");
  };

  const hypnoBars = (night, count) => {
    const segs = nightSegments(night, count);
    return segs.map((s) => `<i data-s="${s}" style="height:${s === "awake" ? 22 : s === "light" ? 48 : s === "rem" ? 72 : 100}%;animation-delay:${Math.random() * 180}ms"></i>`).join("");
  };

  const nightSegments = (night, count = 40) => {
    let seed = String(night.id).split("").reduce((a, c) => a + c.charCodeAt(0), 0) + night.durMin;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    return Array.from({ length: count }, (_, i) => {
      const r = rand();
      if (i < 2 || i > count - 3) return "awake";
      if (r < 0.14) return "awake";
      if (r < 0.5) return "light";
      if (r < 0.78) return "rem";
      return "deep";
    });
  };

  /* alarm editor */
  let editingAlarm = null;
  let draft = null;

  const fillTimeSelects = () => {
    const hours = $("#alarmHour");
    const minutes = $("#alarmMinute");
    if (hours.options.length) return;
    hours.innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("");
    minutes.innerHTML = Array.from({ length: 60 }, (_, i) => `<option value="${i}">${pad(i)}</option>`).join("");
  };

  const paintTimePicker = () => {
    const t = to12(draft.time);
    $("#alarmHour").value = String(t.h12);
    $("#alarmMinute").value = String(t.minute);
    $$("#alarmMeridiem [data-mer]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.mer === t.mer)));
  };

  const readTimePicker = () => {
    const h12 = Number($("#alarmHour").value) || 12;
    const minute = Number($("#alarmMinute").value) || 0;
    const mer = $("#alarmMeridiem [data-mer][aria-selected='true']")?.dataset.mer || "AM";
    let h = h12 % 12;
    if (mer === "PM") h += 12;
    return `${pad(h)}:${pad(minute)}`;
  };

  const paintAlarmForm = () => {
    $$("#alarmDays button").forEach((b) => b.setAttribute("aria-pressed", String(draft.days.includes(Number(b.dataset.day)))));
    $$("#alarmSmart button").forEach((b) => b.setAttribute("aria-selected", String(Number(b.dataset.smart) === draft.smart)));
    $$("#alarmSnooze button").forEach((b) => b.setAttribute("aria-selected", String(Number(b.dataset.snooze) === draft.snooze)));
    $$("#alarmChallenge [data-challenge]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.challenge === draft.challenge)));
    paintTimePicker();
  };

  const openAlarmSheet = (alarm = null) => {
    fillTimeSelects();
    editingAlarm = alarm ? alarm.id : null;
    draft = alarm
      ? { ...alarm, days: [...alarm.days] }
      : { time: "07:30", label: "", days: [1, 2, 3, 4, 5], smart: 30, snooze: 9, challenge: "none", enabled: true };
    $("#alarmSheetTitle").textContent = alarm ? "Editar alarma" : "Nueva alarma";
    $("#alarmLabel").value = draft.label;
    $("#deleteAlarm").hidden = !alarm;
    $("#deleteAlarm").textContent = "Eliminar";
    $("#deleteAlarm").dataset.armed = "0";
    paintAlarmForm();
    openSheet($("#alarmSheet"));
  };

  const renderAlarms = () => {
    const list = $("#alarmList");
    if (!state.alarms.length) {
      list.innerHTML = `<div class="empty"><b>Sin alarmas todavía</b>Crea la primera y verás su cuenta atrás en la portada.<br><button class="linkbtn" data-new-alarm>Crear alarma</button></div>`;
      return;
    }
    list.innerHTML = state.alarms
      .slice()
      .sort((a, b) => a.time.localeCompare(b.time))
      .map((a, i) => {
        const t = to12(a.time);
        return `
        <article class="alarm ${a.enabled ? "" : "off"}" style="animation-delay:${i * 40}ms">
          <button class="alarm-open" data-edit="${a.id}" aria-label="Editar alarma ${t.full}">
            <span class="alarm-time-row">
              <span class="alarm-time">${t.h12}:${pad(t.minute)}</span>
              <span class="alarm-mer">${t.mer}</span>
            </span>
            <span class="alarm-info">
              <span class="alarm-name">${escapeHtml(a.label || "Alarma")}</span>
              <span class="alarm-days">${daysText(a.days)} · ${a.smart ? `smart ${a.smart} min` : "exacta"}</span>
            </span>
          </button>
          <div class="alarm-edit">
            <button class="switch sm" role="switch" aria-checked="${a.enabled}" aria-label="Activar alarma ${t.full}" data-toggle="${a.id}"><span></span></button>
          </div>
        </article>`;
      })
      .join("");
  };

  $("#alarmDays").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-day]");
    if (!b || !draft) return;
    const d = Number(b.dataset.day);
    draft.days = draft.days.includes(d) ? draft.days.filter((x) => x !== d) : [...draft.days, d];
    paintAlarmForm();
  });
  $("#alarmSmart").addEventListener("click", (e) => {
    const b = e.target.closest("[data-smart]");
    if (!b || !draft) return;
    draft.smart = Number(b.dataset.smart);
    paintAlarmForm();
  });
  $("#alarmSnooze").addEventListener("click", (e) => {
    const b = e.target.closest("[data-snooze]");
    if (!b || !draft) return;
    draft.snooze = Number(b.dataset.snooze);
    paintAlarmForm();
  });
  $("#alarmChallenge").addEventListener("click", (e) => {
    const b = e.target.closest("[data-challenge]");
    if (!b || !draft) return;
    draft.challenge = b.dataset.challenge;
    paintAlarmForm();
  });
  $("#alarmHour").addEventListener("change", () => { if (draft) draft.time = readTimePicker(); });
  $("#alarmMinute").addEventListener("change", () => { if (draft) draft.time = readTimePicker(); });
  $("#alarmMeridiem").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mer]");
    if (!b || !draft) return;
    $$("#alarmMeridiem [data-mer]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    draft.time = readTimePicker();
  });

  $("#alarmList").addEventListener("click", (e) => {
    if (e.target.closest("[data-new-alarm]")) { openAlarmSheet(); return; }
    const edit = e.target.closest("[data-edit]");
    if (edit) {
      const a = state.alarms.find((x) => x.id === edit.dataset.edit);
      if (a) openAlarmSheet(a);
      return;
    }
    const tg = e.target.closest("[data-toggle]");
    if (tg) {
      const a = state.alarms.find((x) => x.id === tg.dataset.toggle);
      if (a) {
        a.enabled = !a.enabled;
        save(); renderAlarms(); renderHome();
        const t = to12(a.time);
        toast(a.enabled ? `Alarma ${t.full} activada` : `Alarma ${t.full} desactivada`);
      }
    }
  });

  $("#addAlarm").addEventListener("click", () => openAlarmSheet());
  $("#newAlarmHome").addEventListener("click", () => { switchScreen("alarms"); openAlarmSheet(); });

  $("#saveAlarm").addEventListener("click", () => {
    if (!draft) return;
    draft.time = readTimePicker();
    if (!draft.days.length) { toast("Selecciona al menos un día"); return; }
    const data = {
      ...draft,
      label: $("#alarmLabel").value.trim().slice(0, 28) || "Alarma",
      days: [...draft.days].sort((a, b) => a - b)
    };
    const t = to12(data.time);
    if (editingAlarm) {
      const idx = state.alarms.findIndex((a) => a.id === editingAlarm);
      if (idx >= 0) state.alarms[idx] = { ...state.alarms[idx], ...data };
      toast(`Alarma ${t.full} actualizada`);
    } else {
      state.alarms.push({ ...data, id: "a" + Date.now(), enabled: true });
      toast(`Alarma ${t.full} creada`);
    }
    save(); renderAlarms(); renderHome(); closeSheets();
  });

  $("#deleteAlarm").addEventListener("click", (e) => {
    const b = e.currentTarget;
    if (b.dataset.armed !== "1") {
      b.dataset.armed = "1";
      b.textContent = "¿Seguro?";
      setTimeout(() => { if (b.dataset.armed === "1") { b.dataset.armed = "0"; b.textContent = "Eliminar"; } }, 5000);
      return;
    }
    state.alarms = state.alarms.filter((a) => a.id !== editingAlarm);
    save(); renderAlarms(); renderHome(); closeSheets();
    toast("Alarma eliminada");
  });

  /* ---------------- sleep session ---------------- */
  let session = null;
  let sleepTimer = null;
  let waveRAF = null;
  let live = { quality: 78, wakes: 0, noise: 28 };
  let pendingNote = { text: "", tags: [] };

  const setSleepUI = (running) => {
    $("#sleepIdle").hidden = running;
    $("#sleepLive").hidden = !running;
    $("#sleepBadge").hidden = !running;
    $("#sleepKicker").textContent = running ? "Seguimiento en curso" : "Seguimiento";
    $("#sleepTitle").innerHTML = running ? "Buen <em>descanso</em>" : "Esta <em>noche</em>";
  };

  const startSleep = async () => {
    if (session) {
      switchScreen("sleep");
      toast("Ya hay una noche en curso");
      return;
    }
    session = { start: Date.now(), note: "" };
    live = { quality: 76 + Math.round(Math.random() * 8), wakes: 0, noise: 22 + Math.round(Math.random() * 10) };
    setSleepUI(true);
    switchScreen("sleep");
    $("#stageNow").innerHTML = "Fase estimada · <strong>Ligero</strong>";
    $("#liveQuality").textContent = live.quality;
    $("#liveWakes").textContent = "0";
    $("#liveNoise").textContent = live.noise + " dB";
    startSleepTimer();
    startWave();
    if (state.settings.keepAwake && "wakeLock" in navigator) {
      try { session.lock = await navigator.wakeLock.request("screen"); } catch { /* ignore */ }
    }
    toast("Seguimiento iniciado · sensores en el dispositivo");
  };

  const startSleepTimer = () => {
    clearInterval(sleepTimer);
    sleepTimer = setInterval(() => {
      if (!session) return;
      const secs = Math.floor((Date.now() - session.start) / 1000);
      $("#elapsed").textContent = `${pad(Math.floor(secs / 3600))}:${pad(Math.floor((secs % 3600) / 60))}:${pad(secs % 60)}`;
      if (secs > 0 && secs % 7 === 0) {
        live.noise = clamp(live.noise + Math.round((Math.random() - 0.5) * 4), 18, 48);
        live.wakes = clamp(live.wakes + (Math.random() < 0.12 ? 1 : 0), 0, 9);
        $("#liveNoise").textContent = live.noise + " dB";
        $("#liveWakes").textContent = live.wakes;
        $("#liveQuality").textContent = clamp(live.quality + Math.round((Math.random() - 0.45) * 3), 62, 96);
      }
    }, 1000);
  };

  const startWave = () => {
    const canvas = $("#wave");
    const ctx = canvas.getContext("2d");
    const reduced = document.body.classList.contains("reduce-motion");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    const W = canvas.width, H = canvas.height;
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, "rgba(179,169,255,0)");
      g.addColorStop(0.18, "rgba(179,169,255,.85)");
      g.addColorStop(0.55, "rgba(232,213,171,.9)");
      g.addColorStop(0.9, "rgba(127,224,195,.7)");
      ctx.strokeStyle = g;
      ctx.lineWidth = Math.max(2, 2.4 * dpr);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.shadowColor = "rgba(232,213,171,.45)";
      ctx.shadowBlur = 14 * dpr;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const p = x / W;
        const y = H / 2
          + Math.sin(p * 7 + t) * (H * 0.2) * (0.55 + 0.45 * Math.sin(p * 3.1 + t * 0.6))
          + Math.sin(p * 23 - t * 2.1) * H * 0.045 * Math.sin(t * 0.9);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = Math.max(1, 1.2 * dpr);
      ctx.beginPath();
      for (let x = 0; x <= W; x += 3) {
        const p = x / W;
        const y = H / 2 + Math.sin(p * 5.2 - t * 0.7) * H * 0.11 + Math.sin(p * 17 + t) * H * 0.03;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (!reduced) { t += 0.028; waveRAF = requestAnimationFrame(draw); }
    };
    cancelAnimationFrame(waveRAF);
    draw();
  };

  const simulatedResult = () => {
    const dur = 6 * 60 + 40 + Math.round(Math.random() * 35);
    const quality = 78 + Math.round(Math.random() * 14);
    return {
      durMin: dur,
      quality,
      wakes: Math.round(Math.random() * 4),
      noise: 22 + Math.round(Math.random() * 14),
      stages: stagesFor(quality, Math.floor(Math.random() * 4))
    };
  };

  const stopSleep = () => {
    if (!session) return;
    const realMin = Math.round((Date.now() - session.start) / 60000);
    clearInterval(sleepTimer);
    cancelAnimationFrame(waveRAF);
    const sim = simulatedResult();
    const durMin = realMin >= 30 ? realMin : sim.durMin;
    const quality = realMin >= 30 ? clamp(Math.round(64 + durMin / 9), 55, 96) : sim.quality;
    const night = {
      id: "n" + Date.now(),
      date: todayISO(0),
      durMin,
      quality,
      wakes: realMin >= 30 ? live.wakes : sim.wakes,
      noise: live.noise,
      stages: stagesFor(quality, state.nights.length),
      note: session.note || pendingNote.text || "",
      tags: [...(session.tags || pendingNote.tags || [])],
      simulated: realMin < 30
    };
    state.nights = state.nights.filter((n) => n.date !== night.date);
    state.nights.push(night);
    purgeOldNights();
    save();
    if (session.lock) { try { session.lock.release(); } catch { /* ignore */ } }
    session = null;
    pendingNote = { text: "", tags: [] };
    setSleepUI(false);
    $("#elapsed").textContent = "00:00:00";
    renderHome(); renderHistory(); renderInsights();
    if (state.settings.summary) showSummary(night);
    else toast("Noche guardada en tu historial");
  };

  const showSummary = (night) => {
    $("#summaryDuration").textContent = `${Math.floor(night.durMin / 60)} h ${pad(night.durMin % 60)} min`;
    $("#summaryGrid").innerHTML = `
      <div><span>Calidad</span><b>${night.quality}</b></div>
      <div><span>Despertares</span><b>${night.wakes}</b></div>
      <div><span>Profundo</span><b>${night.stages.deep} %</b></div>
      <div><span>Ruido medio</span><b>${night.noise} dB</b></div>`;
    $("#summaryTitle").textContent = night.quality >= 82 ? "Buen descanso" : night.quality >= 70 ? "Noche regular" : "Noche difícil";
    const modal = $("#summaryModal");
    if (!$("#simNote")) {
      const p = document.createElement("p");
      p.id = "simNote";
      p.className = "fineprint";
      p.style.textAlign = "left";
      p.textContent = "Datos simulados: el prototipo aún no lee los sensores del teléfono.";
      $(".modal-card", modal).insertBefore(p, $(".modal-actions", modal));
    }
    $("#simNote").hidden = !night.simulated;
    modal.hidden = false;
  };

  $("#startSleep").addEventListener("click", startSleep);
  $("#sleepNow").addEventListener("click", startSleep);
  $("#stopSleep").addEventListener("click", stopSleep);
  $("#summaryOk").addEventListener("click", () => { closeSummary(); switchScreen("data"); showDataView("history"); });
  $("#quickNote").addEventListener("click", () => {
    $("#noteText").value = pendingNote.text || "";
    syncNoteTags();
    openSheet($("#noteSheet"));
  });
  $("#saveNote").addEventListener("click", () => {
    pendingNote.text = $("#noteText").value.trim();
    if (session) session.note = pendingNote.text;
    closeSheets();
    toast(session ? "Nota guardada en esta noche" : "Se guardará con tu próxima noche");
  });
  const syncNoteTags = () => {
    $$("#noteTags [data-tag]").forEach((b) => b.setAttribute("aria-pressed", String(pendingNote.tags.includes(b.dataset.tag))));
  };
  $("#noteTags").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tag]");
    if (!b) return;
    const t = b.dataset.tag;
    pendingNote.tags = pendingNote.tags.includes(t) ? pendingNote.tags.filter((x) => x !== t) : [...pendingNote.tags, t];
    syncNoteTags();
  });

  /* ---------------- sounds (WebAudio) ---------------- */
  const SOUND_CFG = {
    brown: { noise: "brown", filter: "lowpass", freq: 620, gain: 0.62 },
    rain: { noise: "pink", filter: "lowpass", freq: 1400, gain: 0.5, lfo: { rate: 0.12, depth: 0.18, target: "gain" } },
    white: { noise: "white", filter: "highpass", freq: 420, gain: 0.5 },
    ocean: { noise: "brown", filter: "lowpass", freq: 480, gain: 0.55, lfo: { rate: 0.075, depth: 0.55, target: "gain" } },
    wind: { noise: "pink", filter: "bandpass", freq: 760, q: 0.55, gain: 0.55, lfo: { rate: 0.06, depth: 320, target: "filter" } },
    fan: { noise: "brown", filter: "lowpass", freq: 420, gain: 0.5, hum: 58 },
    stream: { noise: "white", filter: "bandpass", freq: 1900, q: 0.4, gain: 0.42, lfo: { rate: 0.5, depth: 0.14, target: "gain" } }
  };

  const audio = {
    ctx: null, master: null, nodes: {}, buffers: {}, timer: null, remaining: 0, raf: null,
    ensure() {
      if (this.ctx) return this.ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = (state.sounds.vol / 100) * 0.55;
      this.master.connect(this.ctx.destination);
      return this.ctx;
    },
    buffer(noise) {
      if (this.buffers[noise]) return this.buffers[noise];
      const ctx = this.ensure();
      const len = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        if (noise === "white") d[i] = white * 0.32;
        else if (noise === "pink") { last = 0.985 * last + 0.015 * white; d[i] = last * 2.6; }
        else { last = (last + 0.019 * white) / 1.019; d[i] = last * 3.4; }
      }
      this.buffers[noise] = buf;
      return buf;
    },
    play(type) {
      const cfg = SOUND_CFG[type];
      if (!cfg) return;
      const ctx = this.ensure();
      ctx.resume();
      this.stop(type);
      const src = ctx.createBufferSource();
      src.buffer = this.buffer(cfg.noise);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = cfg.filter;
      filter.frequency.value = cfg.freq;
      if (cfg.q) filter.Q.value = cfg.q;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(cfg.gain, ctx.currentTime + 1.2);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(filter).connect(gain).connect(analyser).connect(this.master);
      const extras = [];
      if (cfg.lfo) {
        const lfo = ctx.createOscillator();
        lfo.frequency.value = cfg.lfo.rate;
        const depth = ctx.createGain();
        if (cfg.lfo.target === "filter") {
          depth.gain.value = cfg.lfo.depth;
          lfo.connect(depth).connect(filter.frequency);
        } else {
          depth.gain.value = cfg.gain * cfg.lfo.depth;
          lfo.connect(depth).connect(gain.gain);
        }
        lfo.start();
        extras.push(lfo);
      }
      if (cfg.hum) {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = cfg.hum;
        const humGain = ctx.createGain();
        humGain.gain.value = 0.03;
        osc.connect(humGain).connect(gain);
        osc.start();
        extras.push(osc);
      }
      src.start();
      this.nodes[type] = { src, gain, analyser, extras, data: new Uint8Array(analyser.frequencyBinCount) };
      this.masters();
      renderSounds();
    },
    stop(type) {
      const n = this.nodes[type];
      if (!n) return;
      try {
        n.gain.gain.cancelScheduledValues(this.ctx.currentTime);
        n.gain.gain.setValueAtTime(n.gain.gain.value, this.ctx.currentTime);
        n.gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.35);
        n.src.stop(this.ctx.currentTime + 0.4);
        n.extras.forEach((o) => { try { o.stop(this.ctx.currentTime + 0.4); } catch { /* ignore */ } });
      } catch { /* ignore */ }
      delete this.nodes[type];
    },
    stopAll() {
      Object.keys(this.nodes).forEach((t) => this.stop(t));
      clearInterval(this.timer); this.timer = null; this.remaining = 0;
      if (this.master) this.master.gain.setTargetAtTime((state.sounds.vol / 100) * 0.55, this.ctx.currentTime, 0.08);
      $("#timerBadge").hidden = true;
      $$("#timerRow [data-timer]").forEach((x) => x.setAttribute("aria-selected", "false"));
      renderSounds(); this.masters();
    },
    isPlaying(type) { return Boolean(this.nodes[type]); },
    volume(v) {
      state.sounds.vol = v;
      if (this.master) this.master.gain.setTargetAtTime((v / 100) * 0.55, this.ctx.currentTime, 0.05);
      save();
    },
    masters() {
      cancelAnimationFrame(this.raf);
      if (!Object.keys(this.nodes).length) return;
      const loop = () => {
        Object.entries(this.nodes).forEach(([type, n]) => {
          const bars = $$(`.sound[data-sound="${type}"] .meter i`);
          if (!bars.length) return;
          n.analyser.getByteTimeDomainData(n.data);
          bars.forEach((bar, i) => {
            const v = n.data[i * 3] / 128;
            bar.style.height = (3 + Math.abs(v - 1) * 34) + "px";
          });
        });
        this.raf = requestAnimationFrame(loop);
      };
      loop();
    },
    startTimer(minutes) {
      clearInterval(this.timer);
      this.remaining = minutes * 60;
      if (!minutes) { $("#timerBadge").hidden = true; return; }
      $("#timerBadge").hidden = false;
      $("#timerBadge").textContent = `${minutes}:00`;
      this.timer = setInterval(() => {
        this.remaining--;
        const m = Math.floor(this.remaining / 60), s = this.remaining % 60;
        $("#timerBadge").textContent = `${m}:${pad(s)}`;
        if (this.remaining <= 3 && this.master) this.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 1);
        if (this.remaining <= 0) {
          this.stopAll();
          toast("Temporizador terminado · sonidos detenidos");
        }
      }, 1000);
    }
  };

  const SOUNDS = [
    { id: "brown", name: "Ruido marrón", desc: "Grave y envolvente · ideal para dormir", icon: "moon" },
    { id: "rain", name: "Lluvia", desc: "Goteo suave sobre la ventana", icon: "drop" },
    { id: "white", name: "Ruido blanco", desc: "Espectro completo · enmascara ruidos", icon: "wave" },
    { id: "ocean", name: "Olas del mar", desc: "Vaivén lento que sube y baja", icon: "shell" },
    { id: "wind", name: "Viento nocturno", desc: "Ráfagas tenues entre los árboles", icon: "wind" },
    { id: "fan", name: "Ventilador", desc: "Zumbido constante y familiar", icon: "fan" },
    { id: "stream", name: "Arroyo", desc: "Agua corriendo sobre piedras", icon: "stream" }
  ];

  const SOUND_ICONS = {
    moon: '<path d="M19 14.6A8 8 0 0 1 9.4 5a8 8 0 1 0 9.6 9.6Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    drop: '<path d="M12 3.5c3.2 3.6 5.5 6.6 5.5 9.4a5.5 5.5 0 0 1-11 0c0-2.8 2.3-5.8 5.5-9.4Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    wave: '<path d="M3 12h2.2l1.8-5 3 10 2.4-7 1.8 4H21" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    shell: '<path d="M4 15c2-2 4-2 6 0s4 2 6 0 4-2 4 0M4 10.5c2-2 4-2 6 0s4 2 6 0 4-2 4 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a2.5 2.5 0 1 1-2.5 2.5M3 16h8a2 2 0 1 1-2 2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
    fan: '<circle cx="12" cy="12" r="2" stroke="currentColor" stroke-width="1.4"/><path d="M12 10c0-4-2-6-4-5s-1 5 4 5ZM14 12c4 0 6-2 5-4s-5-1-5 4ZM12 14c0 4 2 6 4 5s1-5-4-5ZM10 12c-4 0-6 2-5 4s5 1 5-4Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
    stream: '<path d="M4 7c2-1.5 4-1.5 6 0s4 1.5 6 0M4 12c2-1.5 4-1.5 6 0s4 1.5 6 0M4 17c2-1.5 4-1.5 6 0s4 1.5 6 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>'
  };

  const renderSounds = () => {
    $("#soundList").innerHTML = SOUNDS.map((s) => {
      const playing = audio.isPlaying(s.id);
      return `
        <article class="sound ${playing ? "playing" : ""}" data-sound="${s.id}">
          <button class="sound-play" data-play="${s.id}" aria-label="${playing ? "Pausar" : "Reproducir"} ${s.name}" aria-pressed="${playing}">
            ${playing
              ? '<svg viewBox="0 0 24 24" fill="none"><path d="M9 6v12M15 6v12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
              : '<svg viewBox="0 0 24 24" fill="none"><path d="M8 5.5v13l10-6.5-10-6.5Z" fill="currentColor"/></svg>'}
          </button>
          <div class="sound-body">
            <p class="sound-name">${s.name}</p>
            <p class="sound-desc">${s.desc}</p>
            <div class="meter" aria-hidden="true">${Array.from({ length: 14 }, () => "<i></i>").join("")}</div>
          </div>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" style="color:var(--faint);flex:none">${SOUND_ICONS[s.icon]}</svg>
        </article>`;
    }).join("");
  };

  $("#soundList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-play]");
    if (!b) return;
    const id = b.dataset.play;
    if (audio.isPlaying(id)) { audio.stop(id); audio.masters(); renderSounds(); }
    else audio.play(id);
  });

  $("#stopAll").addEventListener("click", () => {
    if (!Object.keys(audio.nodes).length) { toast("No hay sonidos reproduciéndose"); return; }
    audio.stopAll(); toast("Todo detenido");
  });

  $("#masterVol").addEventListener("input", (e) => {
    const v = Number(e.target.value);
    e.target.style.setProperty("--fill", v + "%");
    $("#volOut").textContent = v + " %";
    audio.volume(v);
    $("#stopAll").textContent = v === 0 ? "Volumen a cero · detener todo" : "Detener todo";
  });

  $("#timerRow").addEventListener("click", (e) => {
    const b = e.target.closest("[data-timer]");
    if (!b) return;
    if (!Object.keys(audio.nodes).length) { toast("Reproduce un sonido para usar el temporizador"); return; }
    const min = Number(b.dataset.timer);
    $$("#timerRow [data-timer]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    audio.startTimer(min);
    toast(min ? `Se detendrá en ${min} min` : "Sin límite de tiempo");
  });

  $("#quickSounds").addEventListener("click", (e) => {
    const b = e.target.closest("[data-quick]");
    if (!b) return;
    switchScreen("sounds");
    audio.play(b.dataset.quick);
    toast("Sonido iniciado · ajusta el volumen en Sonidos");
  });

  /* ---------------- history ---------------- */
  let historyFilter = "all";
  const qualityBand = (q) => (q >= 82 ? "good" : q >= 70 ? "fair" : "poor");

  const renderHistory = () => {
    const list = $("#nightList");
    const nights = [...state.nights]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((n) => historyFilter === "all" || qualityBand(n.quality) === historyFilter);
    if (!nights.length) {
      list.innerHTML = `<div class="empty"><b>Sin noches aquí</b>${historyFilter === "all"
        ? "Inicia una noche desde la pestaña Sueño. Tu historial empieza vacío y solo guarda lo que registres."
        : "Prueba con otro filtro."}</div>`;
      return;
    }
    list.innerHTML = nights.map((n) => `
      <article class="night" data-night="${n.id}">
        <button class="night-head" data-expand="${n.id}" aria-expanded="false">
          <span class="night-date">${shortDate(n.date)}</span>
          <span class="night-dur">${Math.floor(n.durMin / 60)} h ${pad(n.durMin % 60)}</span>
          <span class="night-q q-${qualityBand(n.quality)}">${n.quality}</span>
          <svg class="chev" viewBox="0 0 24 24" fill="none"><path d="m8 10 4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <div class="night-body">
          <div class="hypno">${hypnoBars(n, 44)}</div>
          <div class="stagegrid">
            ${[["Profundo", "deep", "#6f7fe0"], ["Ligero", "light", "#b3a9ff"], ["REM", "rem", "#7fe0c3"], ["Despierto", "awake", "#f0b178"]]
              .map(([label, key, color]) => `<span class="stageitem"><i style="background:${color}"></i>${label}<b>${n.stages[key]}%</b></span>`).join("")}
          </div>
          <label class="field">
            <span>Nota de la noche</span>
            <textarea class="night-note" data-note="${n.id}" rows="2" placeholder="Añade un comentario…">${escapeHtml(n.note || "")}</textarea>
          </label>
          <div class="night-tools">
            ${(n.tags || []).length ? `<span class="pill tiny">${escapeHtml(n.tags.join(" · "))}</span>` : ""}
            <button class="ghostmini" data-del="${n.id}">Eliminar</button>
          </div>
        </div>
      </article>`).join("");
  };

  $("#nightList").addEventListener("click", (e) => {
    const ex = e.target.closest("[data-expand]");
    if (ex) {
      const card = ex.closest(".night");
      const open = card.classList.toggle("open");
      ex.setAttribute("aria-expanded", String(open));
      return;
    }
    const del = e.target.closest("[data-del]");
    if (del) {
      const id = del.dataset.del;
      const night = state.nights.find((n) => n.id === id);
      state.nights = state.nights.filter((n) => n.id !== id);
      save(); renderHistory(); renderInsights(); renderHome();
      toast("Noche eliminada", "Deshacer", () => {
        state.nights.push(night); save(); renderHistory(); renderInsights(); renderHome();
      });
    }
  });

  $("#nightList").addEventListener("change", (e) => {
    const ta = e.target.closest("[data-note]");
    if (!ta) return;
    const night = state.nights.find((n) => n.id === ta.dataset.note);
    if (!night) return;
    night.note = ta.value.trim();
    save();
    toast("Nota guardada");
  });

  $("#historyFilters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    historyFilter = b.dataset.filter;
    $$("#historyFilters [data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    renderHistory();
  });

  const download = (name, text, type) => {
    const blob = new Blob([text], { type });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  $("#exportJson").addEventListener("click", () => {
    if (!state.nights.length) { toast("Aún no hay noches que exportar"); return; }
    download("libre-sleep-noches.json", JSON.stringify(state.nights, null, 2), "application/json");
    toast("Exportado JSON · sin salir del dispositivo");
  });
  $("#exportCsv").addEventListener("click", () => {
    if (!state.nights.length) { toast("Aún no hay noches que exportar"); return; }
    const head = "fecha,duracion_min,calidad,despertares,profundo,ligero,rem,despierto,nota\n";
    const rows = state.nights.map((n) =>
      [n.date, n.durMin, n.quality, n.wakes, n.stages.deep, n.stages.light, n.stages.rem, n.stages.awake, `"${(n.note || "").replace(/"/g, "'")}"`].join(",")
    ).join("\n");
    download("libre-sleep-noches.csv", head + rows, "text/csv");
    toast("Exportado CSV");
  });

  /* ---------------- data views ---------------- */
  const showDataView = (view) => {
    $$("#dataTabs [data-dataview]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.dataview === view)));
    $("#viewHistory").hidden = view !== "history";
    $("#viewInsights").hidden = view !== "insights";
    if (view === "insights") renderInsights();
  };
  $("#dataTabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-dataview]");
    if (b) showDataView(b.dataset.dataview);
  });

  let period = 7;
  $("#periodTabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-period]");
    if (!b) return;
    period = Number(b.dataset.period);
    $$("#periodTabs [data-period]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    renderInsights();
  });

  const renderInsights = () => {
    const nights = [...state.nights].sort((a, b) => a.date.localeCompare(b.date)).slice(-period);
    if (!nights.length) {
      $("#avgDuration").textContent = "—";
      $("#qualityValue").textContent = "—";
      $("#qualityArc").style.strokeDashoffset = "301.6";
      $("#bestNight").textContent = "—";
      $("#nightsCount").textContent = "0";
      $("#consistency").textContent = "—";
      $("#stageDonut").style.background = "rgba(238,233,221,.06)";
      $("#stageLegend").innerHTML = "";
      $("#insightLine").textContent = "Registra tu primera noche para ver tus tendencias.";
      $("#durationChart").innerHTML = `<div class="chart-empty">Aquí aparecerá la duración de cada noche cuando empieces a registrar.</div>`;
      return;
    }
    const avgDur = Math.round(nights.reduce((s, n) => s + n.durMin, 0) / nights.length);
    const avgQ = Math.round(nights.reduce((s, n) => s + n.quality, 0) / nights.length);
    $("#avgDuration").textContent = `${Math.floor(avgDur / 60)} h ${pad(avgDur % 60)} min`;
    $("#qualityValue").textContent = avgQ;
    $("#qualityArc").style.strokeDashoffset = String(301.6 * (1 - avgQ / 100));

    const best = nights.reduce((a, b) => (b.quality > a.quality ? b : a));
    $("#bestNight").textContent = `${shortDate(best.date)} · ${best.quality}`;
    $("#nightsCount").textContent = nights.length;

    const mean = nights.reduce((s, n) => s + n.durMin, 0) / nights.length;
    const sd = Math.sqrt(nights.reduce((s, n) => s + (n.durMin - mean) ** 2, 0) / nights.length);
    $("#consistency").textContent = `${clamp(Math.round(100 - sd / 6), 55, 99)} %`;

    const shown = nights.slice(-14);
    const durs = shown.map((n) => n.durMin);
    const lo = Math.min(...durs), hi = Math.max(...durs);
    $("#durationChart").innerHTML = shown.map((n) => {
      const h = 28 + Math.round(((n.durMin - lo) / Math.max(1, hi - lo)) * 72);
      const d = new Date(n.date + "T12:00:00");
      const label = period === 7 ? DAY_NAMES[d.getDay()][0] : String(d.getDate());
      return `<div class="bar ${n.quality >= 82 ? "hi" : ""}"><i style="height:${h}%"></i><span>${label}</span></div>`;
    }).join("");

    const avgStages = {
      deep: Math.round(nights.reduce((s, n) => s + n.stages.deep, 0) / nights.length),
      light: Math.round(nights.reduce((s, n) => s + n.stages.light, 0) / nights.length),
      rem: Math.round(nights.reduce((s, n) => s + n.stages.rem, 0) / nights.length),
      awake: Math.round(nights.reduce((s, n) => s + n.stages.awake, 0) / nights.length)
    };
    const total = avgStages.deep + avgStages.light + avgStages.rem + avgStages.awake || 1;
    const p = (v) => Math.round((v / total) * 100);
    const a = p(avgStages.deep), b = a + p(avgStages.light), c = b + p(avgStages.rem);
    $("#stageDonut").style.background =
      `conic-gradient(#6f7fe0 0 ${a}%, #b3a9ff ${a}% ${b}%, #7fe0c3 ${b}% ${c}%, #f0b178 ${c}% 100%)`;
    $("#stageLegend").innerHTML = [
      ["Profundo", avgStages.deep, "#6f7fe0"],
      ["Ligero", avgStages.light, "#b3a9ff"],
      ["REM", avgStages.rem, "#7fe0c3"],
      ["Despierto", avgStages.awake, "#f0b178"]
    ].map(([l, v, col]) => `<li><i style="background:${col}"></i>${l}<b>${p(v)}%</b></li>`).join("");

    const delta = avgDur - 412;
    $("#insightLine").textContent = delta >= 0
      ? `Duermes ${delta} min más que tu media habitual.`
      : `Duermes ${Math.abs(delta)} min menos que tu media habitual.`;
  };

  /* ---------------- onboarding ---------------- */
  let onboardEdit = false;
  const closeOnboarding = () => {
    $("#onboardModal").hidden = true;
    onboardEdit = false;
  };
  const openOnboarding = (edit = false) => {
    onboardEdit = edit;
    $("#onboardName").value = state.profile.name || "";
    $("#onboardTitle").textContent = "¿Cómo quieres que te llamemos?";
    $("#onboardSave").textContent = edit ? "Guardar nombre" : "Empezar";
    $("#onboardModal").hidden = false;
    setTimeout(() => {
      const input = $("#onboardName");
      input.focus({ preventScroll: true });
      input.select();
    }, 90);
  };
  const commitName = () => {
    const name = $("#onboardName").value.trim().slice(0, 28);
    if (!name && !onboardEdit) {
      $("#onboardName").focus();
      toast("Escribe un nombre o pulsa Ahora no");
      return;
    }
    state.profile.name = name;
    state.profile.onboarded = true;
    save();
    paintGreeting();
    closeOnboarding();
    toast(name ? `Un gusto, ${name}` : "Puedes poner tu nombre cuando quieras en Ajustes");
  };
  const skipOnboarding = () => {
    if (onboardEdit) { closeOnboarding(); return; }
    state.profile.onboarded = true;
    state.profile.name = "";
    save();
    paintGreeting();
    closeOnboarding();
  };
  $("#onboardSave").addEventListener("click", commitName);
  $("#onboardSkip").addEventListener("click", skipOnboarding);
  $("#onboardName").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); commitName(); }
  });

  /* ---------------- settings ---------------- */
  const paintSettings = () => {
    $("#reduceMotion").setAttribute("aria-checked", String(state.settings.reduceMotion));
    $("#keepAwake").setAttribute("aria-checked", String(state.settings.keepAwake));
    $("#saveSummary").setAttribute("aria-checked", String(state.settings.summary));
    document.body.classList.toggle("reduce-motion", state.settings.reduceMotion);
  };

  $("#openSettings").addEventListener("click", () => { paintSettings(); openSheet($("#settingsSheet")); });

  const toggleSetting = (key) => {
    state.settings[key] = !state.settings[key];
    save(); paintSettings();
    if (key === "reduceMotion") toast(state.settings[key] ? "Movimiento reducido" : "Animaciones activadas");
    if (key === "keepAwake") toast(state.settings[key] ? "Pantalla encendida durante el seguimiento" : "Ahorro de batería activado");
    if (key === "saveSummary") toast(state.settings[key] ? "Verás el resumen al terminar" : "Resumen oculto");
  };
  $("#reduceMotion").addEventListener("click", () => toggleSetting("reduceMotion"));
  $("#keepAwake").addEventListener("click", () => toggleSetting("keepAwake"));
  $("#saveSummary").addEventListener("click", () => toggleSetting("saveSummary"));

  $("#changeName").addEventListener("click", () => {
    closeSheets();
    setTimeout(() => openOnboarding(true), 120);
  });

  const refreshAll = () => {
    renderHome(); renderAlarms(); renderHistory(); renderInsights(); paintSettings();
  };

  $("#demoData").addEventListener("click", (e) => {
    const b = e.currentTarget;
    if (b.dataset.armed !== "1") {
      b.dataset.armed = "1";
      b.textContent = "Reemplaza alarmas y noches · pulsa otra vez";
      setTimeout(() => {
        if (b.dataset.armed === "1") {
          b.dataset.armed = "0";
          b.textContent = "Cargar datos de demostración";
        }
      }, 5000);
      return;
    }
    b.dataset.armed = "0";
    b.textContent = "Cargar datos de demostración";
    state.alarms = demoAlarms();
    state.nights = seedNights();
    purgeOldNights();
    save(); refreshAll(); closeSheets();
    toast("Datos de demostración cargados");
  });

  $("#clearHistory").addEventListener("click", (e) => {
    const b = e.currentTarget;
    if (b.dataset.armed !== "1") {
      b.dataset.armed = "1";
      b.textContent = "¿Borrar todo el historial? Pulsa otra vez";
      setTimeout(() => {
        if (b.dataset.armed === "1") {
          b.dataset.armed = "0";
          b.textContent = "Borrar historial";
        }
      }, 5000);
      return;
    }
    b.dataset.armed = "0";
    b.textContent = "Borrar historial";
    state.nights = [];
    save(); refreshAll(); closeSheets();
    toast("Historial borrado");
  });

  $("#exportAll").addEventListener("click", () => {
    download("libre-sleep-completo.json", JSON.stringify(state, null, 2), "application/json");
    toast("Copia exportada");
  });

  /* ---------------- sheets / modals ---------------- */
  let lastFocus = null;
  const openSheet = (sheet) => {
    lastFocus = document.activeElement;
    $("#scrim").hidden = false;
    sheet.hidden = false;
    sheet.style.animation = "none";
    void sheet.offsetWidth;
    sheet.style.animation = "";
    const body = $(".sheet-body", sheet);
    if (body) body.scrollTop = 0;
    const focusable = sheet.querySelector("input, textarea, select, button");
    focusable && setTimeout(() => focusable.focus({ preventScroll: true }), 60);
  };
  const closeSheets = () => {
    $$(".sheet").forEach((s) => { s.hidden = true; });
    $("#scrim").hidden = true;
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  const closeSummary = () => { $("#summaryModal").hidden = true; };
  $("#scrim").addEventListener("click", closeSheets);
  $("#summaryModal").addEventListener("click", (e) => { if (e.target.id === "summaryModal") closeSummary(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!$("#summaryModal").hidden) { closeSummary(); return; }
    if (!$("#onboardModal").hidden) { skipOnboarding(); return; }
    if (!$("#scrim").hidden) closeSheets();
  });

  /* ---------------- utils ---------------- */
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------------- boot ---------------- */
  const boot = () => {
    fillTimeSelects();
    const purged = purgeOldNights();
    if (purged) save();

    tickClock();
    setInterval(tickClock, 30000);
    setInterval(() => { renderHome(); }, 30000);
    paintSettings();

    $("#masterVol").value = state.sounds.vol;
    $("#masterVol").style.setProperty("--fill", state.sounds.vol + "%");
    $("#volOut").textContent = state.sounds.vol + " %";
    $$("#historyFilters [data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === "all")));
    $$("#timerRow [data-timer]").forEach((b) => b.setAttribute("aria-selected", "false"));

    renderHome();
    renderAlarms();
    renderHistory();
    renderSounds();
    renderInsights();
    switchScreen("home");

    if (!state.profile.onboarded) setTimeout(() => openOnboarding(false), 650);
  };

  boot();
})();
