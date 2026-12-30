// Behaviour tests for the card, without a browser: the card is loaded in a VM with a minimal fake DOM
// and renders into a fake shadow root. Run with: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const src = readFileSync(new URL("../src/aquarium-care-card.js", import.meta.url), "utf8");

function load(lang = "en") {
  const defined = {};
  class FakeElement {
    attachShadow() {
      this.shadowRoot = { innerHTML: "", querySelector: () => null, querySelectorAll: () => [] };
      return this.shadowRoot;
    }
    dispatchEvent() { return true; }
  }
  const ctx = {
    HTMLElement: FakeElement,
    customElements: { get: (n) => defined[n], define: (n, c) => { defined[n] = c; } },
    document: { documentElement: { lang } },
    navigator: { language: lang },
    console: { info() {} },
    Intl, Date, Math, Number, String, Array, Object, JSON, Error, RegExp, CustomEvent: class {},
    setTimeout, clearTimeout, setInterval, clearInterval,
    __ACC_TEST__: {},
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { Card: defined["aquarium-care-card"], ctx, helpers: ctx.__ACC_TEST__.helpers };
}

const TZ = "Europe/Amsterdam";
// fixed "now": Tuesday 22 December 2026, 15:00 in Amsterdam
const NOW = Date.parse("2026-12-22T14:00:00Z");

function hass(states, language = "en") {
  const map = {};
  for (const [id, state, attributes] of states) {
    map[id] = { entity_id: id, state, attributes: attributes || {}, last_changed: new Date(NOW - 35 * 60000).toISOString(), last_updated: new Date(NOW - 35 * 60000).toISOString() };
  }
  const calls = [];
  return {
    states: map, entities: {}, language,
    locale: { language, number_format: "language", time_format: "24", time_zone: "server" },
    config: { time_zone: TZ },
    calls,
    callService: async (d, s, data) => { calls.push([d, s, data]); },
    callWS: async () => ({}),
  };
}

function render(config, states, language = "en") {
  const { Card } = load(language);
  const card = new Card();
  const h = hass(states, language);
  const realNow = Date.now;
  Date.now = () => NOW;
  try {
    card.setConfig(config);
    card.hass = h;
  } finally {
    Date.now = realNow;
  }
  return { card, html: card.shadowRoot.innerHTML, h };
}

test("dates from all supported entity types", () => {
  const { helpers } = load();
  const today = helpers.todayNo(TZ, NOW);
  assert.equal(today - helpers.readDate("2026-12-20", TZ).day, 2);
  assert.equal(today - helpers.readDate("2026-12-20 23:30:00", TZ).day, 2);
  // a UTC timestamp late in the evening is already the next day in Amsterdam
  assert.equal(today - helpers.readDate("2026-12-20T23:30:00+00:00", TZ).day, 1);
  assert.equal(helpers.readDate("unknown", TZ), null);
  assert.equal(helpers.readDate("unavailable", TZ), null);
});

test("due status: in time, due tomorrow, due today and overdue", () => {
  const { helpers } = load();
  const d = (s) => helpers.readDate(s, TZ);
  assert.deepEqual([helpers.dueOf(d("2026-12-20"), 7, TZ, NOW).left, helpers.dueOf(d("2026-12-20"), 7, TZ, NOW).level], [5, ""]);
  assert.equal(helpers.dueOf(d("2026-12-16"), 7, TZ, NOW).level, "warning");
  assert.equal(helpers.dueOf(d("2026-12-15"), 7, TZ, NOW).left, 0);
  const late = helpers.dueOf(d("2026-12-10"), 7, TZ, NOW);
  assert.equal(late.left, -5);
  assert.equal(late.level, "error");
  assert.equal(late.frac, 1);
});

// values made inside the VM have other prototypes: compare them as plain JSON
const plain = (x) => JSON.parse(JSON.stringify(x));

test("done actions per domain, read-only entities have none", () => {
  const { helpers } = load();
  const st = (entity_id, attributes) => ({ entity_id, state: "2026-12-20", attributes: attributes || {} });
  assert.deepEqual(plain(helpers.doneAction(st("input_datetime.a", { has_date: true, has_time: false }), TZ, NOW)), ["input_datetime", "set_datetime", { entity_id: "input_datetime.a", date: "2026-12-22" }]);
  assert.deepEqual(plain(helpers.doneAction(st("input_datetime.a", { has_date: true, has_time: true }), TZ, NOW)), ["input_datetime", "set_datetime", { entity_id: "input_datetime.a", datetime: "2026-12-22 15:00:00" }]);
  assert.deepEqual(plain(helpers.doneAction(st("date.a"), TZ, NOW)), ["date", "set_value", { entity_id: "date.a", date: "2026-12-22" }]);
  assert.equal(helpers.doneAction(st("datetime.a"), TZ, NOW)[1], "set_value");
  assert.deepEqual(plain(helpers.doneAction(st("input_button.a"), TZ, NOW)), ["input_button", "press", { entity_id: "input_button.a" }]);
  assert.equal(helpers.doneAction(st("sensor.a"), TZ, NOW), null);
  assert.equal(helpers.doneAction(st("input_datetime.t", { has_date: false, has_time: true }), TZ, NOW), null);
});

const FULL = {
  last_water_change: "input_datetime.tank_last_water_change",
  water_change_interval: 7,
  water_change_mode: "input_boolean.tank_water_change_mode",
  temperature: "sensor.tank_temperature", temperature_min: 23, temperature_max: 27,
  tds: "sensor.tank_tds", tds_max: 300,
  parameters: [{ entity: "sensor.tank_ph", name: "pH", min: 6.5, max: 7.5 }],
  tasks: [{ name: "Clean filter", entity: "date.tank_filter_cleaned", interval: 30, icon: "mdi:air-filter" },
    { name: "Fertiliser", entity: "sensor.tank_fertiliser_last", interval: 7 }],
  show_graph: false,
};
const STATES = [
  ["input_datetime.tank_last_water_change", "2026-12-18", { has_date: true, has_time: false, friendly_name: "Last water change" }],
  ["input_boolean.tank_water_change_mode", "off", {}],
  ["sensor.tank_temperature", "25.1", { unit_of_measurement: "°C", device_class: "temperature" }],
  ["sensor.tank_tds", "342", { unit_of_measurement: "ppm" }],
  ["sensor.tank_ph", "6.9", {}],
  ["date.tank_filter_cleaned", "2026-11-10", {}],
  ["sensor.tank_fertiliser_last", "2026-12-21T08:00:00+00:00", { device_class: "timestamp" }],
];

test("full card in English", () => {
  const { html } = render(FULL, STATES);
  assert.match(html, /Last water change/);
  assert.match(html, /4 <span class="big-unit">days ago<\/span>/);
  assert.match(html, /Next in 3 days/);
  assert.match(html, /Water change in 3 days/);
  assert.match(html, /Too high/); // TDS 342 > 300
  assert.match(html, /1 value\(s\) need attention/);
  assert.match(html, /Overdue by 12 days/); // filter: 42 days ago, every 30
  assert.match(html, /Start water change/);
  assert.match(html, /Water change done/);
  // a timestamp sensor is read-only: no Done button for that task
  assert.equal((html.match(/data-done="task:/g) || []).length, 1);
  assert.doesNotMatch(html, /Water change mode on/);
});

test("Dutch texts and the water change mode banner", () => {
  const states = STATES.map((s) => (s[0] === "input_boolean.tank_water_change_mode" ? [s[0], "on", {}] : s));
  const { html } = render(FULL, states, "nl");
  assert.match(html, /Waterwisselmodus aan/);
  assert.match(html, /sinds 14:25 \(35 min\)/);
  assert.match(html, /Waterwissel beëindigen/);
  assert.match(html, /Laatste waterwissel/);
  assert.match(html, /Te hoog/);
  assert.match(html, /12 dagen te laat/);
});

test("German puts the number in the middle of the words", () => {
  const { html } = render(FULL, STATES, "de");
  assert.match(html, /<span class="big-unit">vor<\/span> 4 <span class="big-unit">Tagen<\/span>/);
});

test("not configured, missing entity, empty title", () => {
  assert.match(render({}, []).html, /Choose the entity of the last water change/);
  assert.match(render({ temperature: "sensor.nope" }, []).html, /Entity not found: sensor\.nope/);
  assert.doesNotMatch(render({ name: "", temperature: "sensor.tank_temperature" }, STATES).html, /class="tc-head"/);
});

test("the Done button needs a second tap and then calls the right action", async () => {
  const { card, h } = render(FULL, STATES);
  card._done("wc");
  assert.equal(h.calls.length, 0);
  assert.match(card.shadowRoot.innerHTML, /Tap again to confirm/);
  card._done("wc");
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(h.calls.length, 1);
  assert.deepEqual(plain(h.calls[0].slice(0, 2)), ["input_datetime", "set_datetime"]);
  assert.match(h.calls[0][2].date, /^\d{4}-\d{2}-\d{2}$/);
  clearTimeout(card._pendingTimer);
});

test("invalid configurations give a translated error", () => {
  const { Card } = load("nl");
  const card = new Card();
  assert.throws(() => card.setConfig({ tasks: "x" }), /tasks moet een lijst zijn/);
  assert.throws(() => card.setConfig({ temperature: "sensor" }), /entiteit-ID/);
  assert.throws(() => card.setConfig({ tds_max: "veel" }), /tds_max moet een getal zijn/);
});

test("stub config finds aquarium entities", () => {
  const { Card } = load();
  const h = hass(STATES.concat([["sensor.living_room_temperature", "20", { device_class: "temperature" }]]));
  const stub = Card.getStubConfig(h);
  assert.equal(stub.last_water_change, "input_datetime.tank_last_water_change");
  assert.equal(stub.water_change_mode, "input_boolean.tank_water_change_mode");
  assert.equal(stub.temperature, "sensor.tank_temperature");
  assert.equal(stub.tds, "sensor.tank_tds");
  assert.deepEqual({ ...Card.getStubConfig({ states: {} }) }, {});
});

test("editor schema: every field has a label in every language", () => {
  for (const lang of ["en", "nl", "de", "fr"]) {
    const { Card } = load(lang);
    const form = Card.getConfigForm();
    const names = [];
    const walk = (s) => { for (const x of s) { if (x.schema) walk(x.schema); else names.push(x.name); } };
    walk(form.schema);
    for (const n of names) assert.ok(form.computeLabel({ name: n }), `${lang}: no label for ${n}`);
  }
});

test("history: unavailable, unknown and empty states are gaps, not zero", async () => {
  const { Card } = load();
  const card = new Card();
  const h = hass(STATES);
  const t0 = NOW / 1000 - 7200;
  h.callWS = async () => ({ "sensor.tank_tds": [
    { s: "300", lu: t0 }, { s: "unavailable", lu: t0 + 600 }, { s: "", lu: t0 + 1200 }, { s: "unknown", lu: t0 + 1800 }, { s: "280", lu: t0 + 2400 },
  ] });
  card.setConfig({ ...FULL, show_graph: true });
  card.hass = h;
  await new Promise((r) => setTimeout(r, 0));
  assert.deepEqual(plain(card._history.map((p) => p[1])), [300, 280]);
  // a new state that is not a number is not added either
  card.hass = { ...h, states: { ...h.states, "sensor.tank_tds": { ...h.states["sensor.tank_tds"], state: "unavailable", last_updated: new Date().toISOString() } } };
  assert.deepEqual(plain(card._history.map((p) => p[1])), [300, 280]);
});

test("stub config also finds input_number water values", () => {
  const { Card } = load();
  const h = hass([
    ["input_number.aquarium_temperature", "25", { unit_of_measurement: "°C" }],
    ["input_number.aquarium_tds", "180", { unit_of_measurement: "ppm" }],
    ["input_number.living_room_target", "21", { unit_of_measurement: "°C" }],
  ]);
  const stub = Card.getStubConfig(h);
  assert.equal(stub.temperature, "input_number.aquarium_temperature");
  assert.equal(stub.tds, "input_number.aquarium_tds");
});

test("a task whose entity holds the NEXT due date", async () => {
  const { helpers } = load();
  const d = (s) => helpers.readDate(s, TZ);
  // NOW is 22 December: next time on the 25th = in 3 days, 4 of 7 days gone
  const due = helpers.dueNext(d("2026-12-25"), 7, TZ, NOW);
  assert.deepEqual([due.left, due.ago, due.level], [3, 4, ""]);
  assert.equal(helpers.dueNext(d("2026-12-20"), 7, TZ, NOW).level, "error");
  assert.equal(helpers.dueNext(d("2026-12-23"), 7, TZ, NOW).level, "warning");
  // Done writes today + interval, a button cannot hold a date
  const st = (entity_id, attributes) => ({ entity_id, state: "2026-12-25", attributes: attributes || {} });
  assert.deepEqual(plain(helpers.doneAction(st("input_datetime.p", { has_date: true, has_time: false }), TZ, NOW, 7)), ["input_datetime", "set_datetime", { entity_id: "input_datetime.p", date: "2026-12-29" }]);
  assert.equal(helpers.doneAction(st("input_button.p"), TZ, NOW, 7), null);
  const cfg = { tasks: [{ name: "Plant food", entity: "input_datetime.tank_plant_food", interval: 7, next_due: true }], show_graph: false };
  const states = [["input_datetime.tank_plant_food", "2026-12-25", { has_date: true, has_time: false }]];
  const { html, card, h } = render(cfg, states);
  assert.match(html, /Next in 3 days/);
  assert.equal((html.match(/data-done="task:/g) || []).length, 1);
  card._done("task:0");
  card._done("task:0");
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(h.calls[0][2].date > "2026-12-22", true);
  clearTimeout(card._pendingTimer);
  // without an interval there is no Done button
  const none = render({ tasks: [{ name: "Plant food", entity: "input_datetime.tank_plant_food", next_due: true }], show_graph: false }, states).html;
  assert.equal((none.match(/data-done="task:/g) || []).length, 0);
});

test("a task with done_entity runs that entity instead of writing the date", async () => {
  const { helpers } = load();
  assert.deepEqual(plain(helpers.triggerAction("input_boolean.g")), ["input_boolean", "turn_on", { entity_id: "input_boolean.g" }]);
  assert.deepEqual(plain(helpers.triggerAction("script.s")), ["script", "turn_on", { entity_id: "script.s" }]);
  assert.deepEqual(plain(helpers.triggerAction("button.b")), ["button", "press", { entity_id: "button.b" }]);
  assert.deepEqual(plain(helpers.triggerAction("automation.a")), ["automation", "trigger", { entity_id: "automation.a" }]);
  assert.equal(helpers.triggerAction("sensor.x"), null);
  const cfg = { tasks: [{ name: "Plant food", entity: "input_datetime.tank_plant_food", interval: 7, next_due: true, done_entity: "input_boolean.tank_plant_food_given" }], show_graph: false };
  const states = [["input_datetime.tank_plant_food", "2026-12-25 10:00:00", { has_date: true, has_time: true }], ["input_boolean.tank_plant_food_given", "off", {}]];
  const { html, card, h } = render(cfg, states);
  assert.match(html, /Next in 3 days/);
  card._done("task:0");
  card._done("task:0");
  await new Promise((r) => setTimeout(r, 0));
  assert.deepEqual(plain(h.calls[0].slice(0, 3)), ["input_boolean", "turn_on", { entity_id: "input_boolean.tank_plant_food_given" }]);
  clearTimeout(card._pendingTimer);
  // a missing done entity: no button
  const gone = render(cfg, states.slice(0, 1)).html;
  assert.equal((gone.match(/data-done="task:/g) || []).length, 0);
});

test("limits can come from an entity (one source for card and automations)", () => {
  const cfg = { ...FULL, tds_max: "input_number.tank_tds_max", temperature_min: "input_number.tank_temp_min", temperature_max: 27 };
  const st = [...STATES, ["input_number.tank_tds_max", "400.0", {}], ["input_number.tank_temp_min", "26", {}]];
  const { html } = render(cfg, st);
  assert.doesNotMatch(html, /Too high/); // TDS 342 < 400 from the helper
  assert.match(html, /Too low/); // 25.1 < 26 from the helper
  const { html: h2 } = render({ ...FULL, tds_max: "input_number.tank_tds_max" }, [...STATES, ["input_number.tank_tds_max", "300", {}]]);
  assert.match(h2, /Too high/);
  const { html: h3 } = render({ ...FULL, tds_max: "input_number.missing" }, STATES);
  assert.doesNotMatch(h3, /Too high/); // unknown entity = no limit
});

test("no value yet shows its own empty text, an offline sensor stays 'Unavailable'", () => {
  const set = (id, state) => STATES.map((s) => (s[0] === id ? [id, state, s[2]] : s));
  const { html } = render(FULL, set("sensor.tank_ph", "unknown"));
  assert.match(html, /Not tested yet/);
  assert.doesNotMatch(html, /Unavailable/);
  const { html: h2 } = render(FULL, set("sensor.tank_ph", "unavailable"));
  assert.match(h2, /Unavailable/);
  const { html: h3 } = render(FULL, set("sensor.tank_temperature", "unknown"));
  assert.match(h3, /No reading yet/);
  const own = { ...FULL, parameters: [{ entity: "sensor.tank_ph", name: "pH", empty_text: "Test on Sunday" }] };
  const { html: h4 } = render(own, set("sensor.tank_ph", ""));
  assert.match(h4, /Test on Sunday/);
  const { html: h5 } = render(FULL, set("sensor.tank_ph", "unknown"), "nl");
  assert.match(h5, /Nog niet getest/);
});

test("limit forecast: a rising value reaches the maximum, no trend gives nothing", () => {
  const { helpers } = load();
  const H = 3600e3, from = NOW - 4 * 24 * H;
  // 10 ppm per day from 200 right after the change; now 240, max 300 -> 6 days
  const pts = [[from - H, 320], [from + H, 200]];
  for (let i = 1; i <= 8; i++) pts.push([from + H + i * 12 * H, 200 + i * 5]);
  const fc = helpers.limitForecast(pts, from - 2 * H, NOW, 240, null, 300);
  assert.ok(fc);
  assert.ok(Math.abs((fc.eta - NOW) / (24 * H) - 6) < 0.05);
  // flat, too few points, too short, or already above the limit: no forecast
  assert.equal(helpers.limitForecast(pts.map((p) => [p[0], 200]), from, NOW, 200, null, 300), null);
  assert.equal(helpers.limitForecast(pts.slice(0, 3), from, NOW, 240, null, 300), null);
  assert.equal(helpers.limitForecast([[NOW - 4 * H, 200], [NOW - 3 * H, 201], [NOW - 2 * H, 202], [NOW - H, 203]], NOW - 5 * H, NOW, 203, null, 300), null);
  assert.equal(helpers.limitForecast(pts, from, NOW, 310, null, 300), null);
  // falling towards a minimum
  const down = pts.slice(1).map((p) => [p[0], 400 - (p[1] - 200)]);
  const fd = helpers.limitForecast(down, from, NOW, 360, 300, null);
  assert.equal(fd, null, "the trend starts at the lowest point after the change, so a falling series has no trend");
  // more than 90 days away: nothing
  const slow = [[from + H, 200], [from + 20 * H, 200.1], [from + 40 * H, 200.2], [from + 60 * H, 200.3], [from + 80 * H, 200.4]];
  assert.equal(helpers.limitForecast(slow, from, NOW, 200.4, null, 300), null);
});

test("fresh drop: highest value before the lowest value after the change", () => {
  const { helpers } = load();
  const H = 3600e3, dayStart = NOW - 15 * H;
  const pts = [[dayStart - 30 * H, 500], [dayStart - 10 * H, 340], [dayStart - 2 * H, 350], [dayStart + 6 * H, 352], [dayStart + 9 * H, 210], [dayStart + 12 * H, 214]];
  assert.deepEqual({ ...helpers.freshDrop(pts, dayStart, NOW) }, { before: 352, after: 210, pct: 40 });
  // no data before, or no drop: nothing
  assert.equal(helpers.freshDrop(pts.slice(4), dayStart, NOW), null);
  assert.equal(helpers.freshDrop([[dayStart - H, 200], [dayStart + H, 220]], dayStart, NOW), null);
});

async function renderWithHistory(config, states, rows, language = "en") {
  const { Card } = load(language);
  const card = new Card();
  const h = hass(states, language);
  h.callWS = async () => ({ [config.tds]: rows });
  const realNow = Date.now;
  Date.now = () => NOW;
  try {
    card.setConfig(config);
    card.hass = h;
    await new Promise((r) => setTimeout(r, 0));
    return card.shadowRoot.innerHTML;
  } finally {
    Date.now = realNow;
  }
}

test("the TDS tile tells when the limit is reached, orange when that is before the next water change", async () => {
  // last change Friday 18 December (date only), every 7 days -> next Friday 25 December
  const t0 = Date.parse("2026-12-18T10:00:00Z") / 1000;
  const rows = [{ s: "400", lu: t0 - 3600 }, { s: "250", lu: t0 + 3600 }];
  for (let i = 1; i <= 8; i++) rows.push({ s: String(250 + i * 10), lu: t0 + 3600 + i * 12 * 3600 });
  // +20 ppm per day; with 342 now and a max of 360 the limit is reached tomorrow (Wednesday 23 December)
  const states = STATES.map((s) => (s[0] === "sensor.tank_tds" ? ["sensor.tank_tds", "342", { unit_of_measurement: "ppm" }] : s));
  const html = await renderWithHistory({ ...FULL, show_graph: true, tds_max: 360 }, states, rows);
  assert.match(html, /Limit reached around Wednesday, December 23/);
  assert.match(html, /tile-extra forecast warning/);
  assert.match(html, /before the next water change/);
  const nl = await renderWithHistory({ ...FULL, show_graph: true, tds_max: 360, language: "nl" }, states, rows, "nl");
  assert.match(nl, /Grens bereikt rond woensdag 23 december \(vóór de volgende waterwissel\)/);
  // a limit far after the next water change: not orange
  const far = await renderWithHistory({ ...FULL, show_graph: true, tds_max: 600 }, states, rows);
  assert.match(far, /tile-extra forecast"/);
  assert.doesNotMatch(far, /before the next water change/);
});

test("on the day of a water change the card celebrates with the TDS drop", async () => {
  const today = ["input_datetime.tank_last_water_change", "2026-12-22", { has_date: true, has_time: false }];
  const states = [today, ...STATES.filter((s) => s[0] !== today[0])];
  const t0 = Date.parse("2026-12-22T10:00:00Z") / 1000;
  const rows = [{ s: "380", lu: t0 - 20 * 3600 }, { s: "400", lu: t0 - 3600 }, { s: "240", lu: t0 + 1800 }, { s: "245", lu: t0 + 7200 }];
  const html = await renderWithHistory({ ...FULL, show_graph: true }, states, rows);
  assert.match(html, /class="fresh"/);
  assert.match(html, /Fresh water!/);
  assert.match(html, /TDS 400 ppm → 240 ppm \(−40 %\)/);
  // without TDS history a friendly line, and celebrate: false turns it off
  const plainHtml = render({ ...FULL, tds: undefined, show_graph: false }, states).html;
  assert.match(plainHtml, /Your fish are swimming in clean water again\./);
  assert.doesNotMatch(render({ ...FULL, celebrate: false }, states).html, /class="fresh"/);
  // the day after: no celebration
  assert.doesNotMatch(render(FULL, STATES).html, /class="fresh"/);
});

test("forecast from an own sensor: days, hours, a timestamp, too far away or unknown", () => {
  const { helpers } = load();
  const D = 86400000;
  const st = (state, attributes = {}) => ({ state, attributes });
  assert.equal(helpers.forecastFromEntity(st("14", { unit_of_measurement: "d" }), NOW, TZ).eta, NOW + 14 * D);
  assert.equal(helpers.forecastFromEntity(st("36", { unit_of_measurement: "h" }), NOW, TZ).eta, NOW + 36 * 3600e3);
  assert.equal(helpers.forecastFromEntity(st("2026-12-30T08:00:00+00:00", { device_class: "timestamp" }), NOW, TZ).eta, Date.parse("2026-12-30T08:00:00Z"));
  assert.equal(helpers.forecastFromEntity(st("365", { unit_of_measurement: "d" }), NOW, TZ), null);
  assert.equal(helpers.forecastFromEntity(st("unknown"), NOW, TZ), null);
  assert.equal(helpers.forecastFromEntity(st("-2"), NOW, TZ), null);
  assert.equal(helpers.forecastFromEntity(undefined, NOW, TZ), null);
});

test("forecast_entity is shown instead of the own calculation, forecast: false hides it", () => {
  const states = [...STATES, ["sensor.tank_tds_days_to_limit", "2", { unit_of_measurement: "d" }]];
  const html = render({ ...FULL, forecast_entity: "sensor.tank_tds_days_to_limit" }, states).html;
  assert.match(html, /Limit reached around Thursday, December 24 \(before the next water change\)/);
  assert.doesNotMatch(render({ ...FULL, forecast_entity: "sensor.tank_tds_days_to_limit", forecast: false }, states).html, /class="tile-extra forecast/);
  assert.throws(() => render({ ...FULL, forecast_entity: "not an entity" }, states));
});

test("Done keeps pointing at the right task when an earlier task entity is missing (hacs/default#17641 review)", async () => {
  const cfg = { show_graph: false, tasks: [
    { name: "A", entity: "input_datetime.tank_gone", interval: 7 },
    { name: "B", entity: "input_datetime.tank_b", interval: 7 },
    { name: "C", entity: "input_datetime.tank_c", interval: 7 }] };
  const states = [["input_datetime.tank_b", "2026-12-20", { has_date: true, has_time: false }],
    ["input_datetime.tank_c", "2026-12-19", { has_date: true, has_time: false }]];
  const { html, card, h } = render(cfg, states);
  assert.deepEqual(html.match(/data-done="task:\d"/g), ['data-done="task:1"', 'data-done="task:2"']);
  card._done("task:2");
  assert.match(card.shadowRoot.innerHTML, /data-done="task:2"[^>]*>Tap again to confirm/);
  card._done("task:2");
  await new Promise((r) => setTimeout(r, 0));
  clearTimeout(card._pendingTimer);
  assert.equal(h.calls.length, 1);
  assert.equal(h.calls[0][2].entity_id, "input_datetime.tank_c");
});

test("a missing last_water_change entity does not stop the card once the TDS history has loaded (hacs/default#17641 review)", async () => {
  const t0 = Date.parse("2026-12-18T10:00:00Z") / 1000;
  const rows = [{ s: "300", lu: t0 }, { s: "320", lu: t0 + 86400 }, { s: "342", lu: t0 + 2 * 86400 }];
  const html = await renderWithHistory({ ...FULL, last_water_change: "input_datetime.tank_gone", show_graph: true }, STATES, rows);
  assert.match(html, /Entity not found: input_datetime\.tank_gone/);
  assert.match(html, /<svg/);
  assert.doesNotMatch(html, /<ha-spinner/);
});
