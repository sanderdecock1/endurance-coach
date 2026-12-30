const TIMES = [
  "08:00",
  "10:30",
  "13:00",
  "15:30",
  "18:00",
  "20:30",
];

const DAYS_AHEAD = Math.floor(60 / TIMES.length);

const ID_PREFIX = "creatine-";
const SCRIPT_NAME = encodeURIComponent(Script.name());
const RUN_URL = "scriptable:///run/" + SCRIPT_NAME;
const TAKEN_URL = RUN_URL + "?action=taken";

const pad = (n) => String(n).padStart(2, "0");
const dayKey = (d) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join(
    "-",
  );
const clock = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

function addDays(date, days) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + days,
  );
}

function slotsOn(day) {
  return TIMES.map((time) => {
    const [hour, minute] = time.split(":").map(Number);
    const date = new Date(
      day.getFullYear(),
      day.getMonth(),
      day.getDate(),
      hour,
      minute,
    );
    return { id: `${ID_PREFIX}${dayKey(day)}-${time}`, date };
  });
}

const files = FileManager.local();
const statePath = files.joinPath(
  files.documentsDirectory(),
  "creatine-reminder.json",
);

function loadState() {
  const defaults = {
    taken: [],
    scheduled: [],
    needsSync: false,
    widgetCanSync: true,
  };
  if (!files.fileExists(statePath)) return defaults;
  return {
    ...defaults,
    ...JSON.parse(files.readString(statePath)),
  };
}

function saveState(state) {
  files.writeString(statePath, JSON.stringify(state));
}

const isTaken = (state, date) => state.taken.includes(dayKey(date));

function streak(state, now) {
  let day = isTaken(state, now) ? now : addDays(now, -1);
  let count = 0;
  while (isTaken(state, day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

function wantedSlots(state, now) {
  const firstDay = isTaken(state, now) ? 1 : 0;
  const slots = [];
  for (let i = 0; i < DAYS_AHEAD; i++) {
    slots.push(...slotsOn(addDays(now, firstDay + i)));
  }
  return slots.filter((slot) => slot.date > now);
}

async function ourIds(notifications) {
  return (await notifications)
    .map((n) => n.identifier)
    .filter((id) => id.startsWith(ID_PREFIX));
}

async function scheduleSlot(slot, isLast) {
  const n = new Notification();
  n.identifier = slot.id;
  n.threadIdentifier = "creatine";
  n.title = "Take your creatine";
  n.body = isLast
    ? "Last planned reminder. Mark as taken to plan more."
    : "Hold this notification to mark it as taken.";
  n.sound = "default";
  n.openURL = RUN_URL;
  n.addAction("Taken", TAKEN_URL, false);
  n.setTriggerDate(slot.date);
  await n.schedule();
}

async function syncReminders(state, inWidget) {
  const now = new Date();
  const wanted = wantedSlots(state, now);
  const wantedIds = wanted.map((slot) => slot.id);
  const pending = await ourIds(Notification.allPending());

  const futureIds = Array.from({ length: DAYS_AHEAD + 1 }, (_, i) =>
    slotsOn(addDays(now, i)),
  )
    .flat()
    .filter((slot) => slot.date > now)
    .map((slot) => slot.id);
  const expected = state.scheduled.filter((id) =>
    futureIds.includes(id),
  );
  if (inWidget && expected.length > 0 && pending.length === 0) {
    throw new Error("The widget cannot see the planned reminders.");
  }

  const stale = pending.filter((id) => !wantedIds.includes(id));
  if (stale.length > 0) await Notification.removePending(stale);

  for (const [i, slot] of wanted.entries()) {
    const isLast = i === wanted.length - 1;
    const wasLast =
      slot.id === state.scheduled[state.scheduled.length - 1];
    if (!pending.includes(slot.id) || (wasLast && !isLast))
      await scheduleSlot(slot, isLast);
  }

  if (isTaken(state, now)) {
    const delivered = await ourIds(Notification.allDelivered());
    if (delivered.length > 0)
      await Notification.removeDelivered(delivered);
  }

  const after = await ourIds(Notification.allPending());
  if (after.some((id) => stale.includes(id))) {
    throw new Error("Some reminders could not be cancelled.");
  }
  if (wantedIds.some((id) => !after.includes(id))) {
    throw new Error(
      "Allow notifications for Scriptable in Settings.",
    );
  }

  state.scheduled = wantedIds;
  state.needsSync = false;
  saveState(state);
}

async function setTaken(state, taken, inWidget) {
  const today = dayKey(new Date());
  state.taken = state.taken.filter((day) => day !== today);
  if (taken) state.taken.push(today);
  state.needsSync = true;
  saveState(state);
  await syncReminders(state, inWidget);
}

function buildWidget(state) {
  const now = new Date();
  const taken = isTaken(state, now);
  const next = slotsOn(now).find((slot) => slot.date > now);
  const days = streak(state, now);

  const background = taken
    ? new Color("#1F7A4D")
    : Color.dynamic(new Color("#FFFFFF"), new Color("#1C1C1E"));
  const primary = taken
    ? Color.white()
    : Color.dynamic(new Color("#1C1C1E"), new Color("#FFFFFF"));
  const secondary = taken
    ? new Color("#D5F0E1")
    : Color.dynamic(new Color("#5F5F65"), new Color("#AEAEB2"));

  const widget = new ListWidget();
  widget.backgroundColor = background;
  widget.setPadding(0, 0, 0, 0);

  const card = widget.addStack();
  card.layoutVertically();
  card.backgroundColor = background;
  card.setPadding(16, 16, 16, 16);

  const addLine = (parent, text, font, color) => {
    const line = parent.addText(text);
    line.font = font;
    line.textColor = color;
    line.lineLimit = 1;
    line.minimumScaleFactor = 0.7;
    return line;
  };

  const header = card.addStack();
  header.centerAlignContent();
  addLine(header, "Creatine", Font.semiboldSystemFont(15), primary);
  header.addSpacer();
  const icon = header.addImage(
    SFSymbol.named(taken ? "checkmark.circle.fill" : "circle")
      .image,
  );
  icon.imageSize = new Size(22, 22);
  icon.tintColor = taken ? Color.white() : secondary;

  card.addSpacer();

  if (taken) {
    const weekday = now.toLocaleDateString("en-GB", {
      weekday: "long",
    });
    addLine(card, "Taken", Font.boldSystemFont(26), primary);
    addLine(card, weekday, Font.systemFont(13), secondary);
    card.addSpacer(4);
    const footer = state.needsSync
      ? "Tap to stop reminders"
      : `${days}-day streak`;
    addLine(card, footer, Font.mediumSystemFont(13), primary);
    widget.url = state.needsSync ? TAKEN_URL : RUN_URL;
  } else {
    addLine(
      card,
      next ? `Next reminder ${clock(next.date)}` : "Not taken yet",
      Font.systemFont(13),
      secondary,
    );
    card.addSpacer(8);
    const button = card.addStack();
    button.backgroundColor = new Color("#1F7A4D");
    button.cornerRadius = 12;
    button.setPadding(10, 0, 10, 0);
    button.addSpacer();
    addLine(
      button,
      "Mark taken",
      Font.semiboldSystemFont(15),
      Color.white(),
    );
    button.addSpacer();
    if (state.widgetCanSync && card.setAction)
      card.setAction("Mark creatine as taken", { id: "taken" });
    widget.url = TAKEN_URL;
  }

  const midnight = addDays(now, 1);
  if (taken && state.needsSync)
    widget.refreshAfterDate = new Date(now.getTime() + 60 * 1000);
  else
    widget.refreshAfterDate = !taken && next ? next.date : midnight;
  return widget;
}

async function runInWidget() {
  const state = loadState();
  if (args.widgetAction && args.widgetAction.id === "taken") {
    try {
      await setTaken(state, true, true);
    } catch (error) {
      console.error(error);
      state.widgetCanSync = false;
      saveState(state);
    }
  }
  Script.setWidget(buildWidget(state));
}

async function showStatus(state) {
  const now = new Date();
  const taken = isTaken(state, now);
  const next = wantedSlots(state, now)[0];
  const nextDay =
    dayKey(next.date) === dayKey(now) ? "today" : "tomorrow";

  const alert = new Alert();
  alert.title = taken
    ? "Creatine taken today"
    : "Creatine not taken yet";
  const when = `${nextDay} at ${clock(next.date)}`;
  const days = streak(state, now);
  alert.message = `Next reminder: ${when}.\nStreak: ${days}`;
  alert.addAction(taken ? "Undo" : "Mark taken");
  alert.addCancelAction("Close");
  if ((await alert.presentAlert()) === 0)
    await setTaken(state, !taken, false);
}

async function runInApp() {
  const state = loadState();
  try {
    if (args.queryParameters.action === "taken") {
      await setTaken(state, true, false);
    } else {
      await syncReminders(state, false);
    }
    await showStatus(state);
  } catch (error) {
    const alert = new Alert();
    alert.title = "Reminders not updated";
    alert.message = error.message;
    alert.addCancelAction("Close");
    await alert.presentAlert();
  }
  Script.setWidget(buildWidget(state));
}

if (config.runsInWidget || args.widgetAction) await runInWidget();
else await runInApp();
Script.complete();
