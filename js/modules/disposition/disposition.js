import { createDataTable } from "../../components/ui/data-table.js";

const STORAGE_KEY = "ra-transport-2-demo-disposition-v1";
const state = loadState();
let activeTab = "hours";

const tabs = [
  ["hours", "Arbeitszeiten"],
  ["tours", "Tourenliste"],
  ["drivers", "Fahrer"],
  ["tour-pharmacies", "Touren & Apotheken"],
  ["report", "Monatsbericht"]
];

export function renderDisposition(root, selectedTab = "hours") {
  if (tabs.some(([id]) => id === selectedTab)) activeTab = selectedTab;
  const heading = document.createElement("div");
  heading.className = "page-intro";
  const title = document.createElement("h1");
  title.textContent = "Disposition";
  const subtitle = document.createElement("p");
  subtitle.textContent = "Arbeitszeiten, Touren und Fahrer verwalten";
  heading.append(title, subtitle);

  const notice = document.createElement("div");
  notice.className = "demo-notice";
  notice.textContent = "Demo-Modus: Änderungen werden lokal in diesem Browser gespeichert. Es besteht keine Verbindung zu Supabase und keine Synchronisierung mit anderen Geräten.";

  const nav = document.createElement("div");
  nav.className = "module-tabs";
  nav.setAttribute("aria-label", "Disposition-Unterbereiche");
  const panel = document.createElement("div");
  panel.className = "module-panel";

  const draw = () => {
    nav.replaceChildren();
    tabs.forEach(([id, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "module-tab" + (activeTab === id ? " active" : "");
      button.textContent = label;
      button.setAttribute("aria-pressed", String(activeTab === id));
      button.addEventListener("click", () => { activeTab = id; draw(); });
      nav.append(button);
    });
    panel.replaceChildren();
    if (activeTab === "hours") renderHours(panel);
    if (activeTab === "tours") renderTours(panel);
    if (activeTab === "drivers") renderDrivers(panel);
    if (activeTab === "report") renderReport(panel);
    if (activeTab === "tour-pharmacies") renderTourPharmacies(panel);
  };

  root.append(heading, notice, nav, panel);
  draw();
}

function loadState() {
  const empty = { shifts: [], drivers: [], tours: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") return empty;
    return {
      shifts: Array.isArray(saved.shifts) ? saved.shifts : [],
      drivers: Array.isArray(saved.drivers) ? saved.drivers : [],
      tours: Array.isArray(saved.tours) ? saved.tours : []
    };
  } catch { return empty; }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    window.alert("Die lokalen Browserdaten konnten nicht gespeichert werden. Bitte prüfen Sie den verfügbaren Speicherplatz und die Browsereinstellungen.");
    return false;
  }
}

function makeField(label, name, type = "text", required = true, options = {}) {
  const wrap = document.createElement("label");
  wrap.className = "ra-form-field";
  const caption = document.createElement("span");
  caption.textContent = label;
  let input;
  if (options.select) {
    input = document.createElement("select");
    options.select.forEach(item => {
      const option = document.createElement("option");
      option.value = item.value;
      option.textContent = item.label;
      input.append(option);
    });
  } else {
    input = document.createElement("input");
    input.type = type;
  }
  input.className = options.select ? "ra-select" : "ra-input";
  input.name = name;
  input.required = required;
  if (options.min != null) input.min = String(options.min);
  if (options.max != null) input.max = String(options.max);
  if (options.step != null) input.step = String(options.step);
  wrap.append(caption, input);
  return { wrap, input };
}

function sectionTitle(value) {
  const title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = value;
  return title;
}

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatHours(value) {
  return Number(value || 0).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function createTable(columns, rows, emptyMessage) {
  return createDataTable({ columns, rows, emptyMessage });
}

function renderHours(root) {
  root.append(sectionTitle("Touren für einen Fahrer erfassen"));
  const form = document.createElement("form");
  form.className = "shift-form";

  const datesBlock = document.createElement("div");
  const datesLabel = document.createElement("h3");
  datesLabel.textContent = "Arbeitstage";
  const dateRows = document.createElement("div");
  dateRows.className = "date-entries";
  const addDate = document.createElement("button");
  addDate.type = "button";
  addDate.className = "ra-button ra-button-secondary";
  addDate.textContent = "+ Weiteren Tag hinzufügen";

  const addDateRow = (value = localDate()) => {
    const row = document.createElement("div");
    row.className = "date-entry";
    const date = document.createElement("input");
    date.type = "date";
    date.required = true;
    date.value = value;
    date.dataset.workDate = "true";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "ra-button ra-button-danger";
    remove.textContent = "Löschen";
    remove.addEventListener("click", () => {
      if (dateRows.children.length === 1) return;
      row.remove();
    });
    row.append(date, remove);
    dateRows.append(row);
  };
  addDateRow();
  addDate.addEventListener("click", () => addDateRow());
  datesBlock.append(datesLabel, dateRows, addDate);

  const driverOptions = [{ value: "", label: "Fahrer auswählen" }, ...state.drivers.map(x => ({ value: x.id, label: x.name }))];
  const driver = makeField("Fahrer", "driver", "text", true, { select: driverOptions });
  const tourTitle = document.createElement("h3");
  tourTitle.textContent = "Touren auswählen";
  const tourList = document.createElement("div");
  tourList.className = "tour-checklist";
  const selectedTotal = document.createElement("p");
  selectedTotal.className = "report-total";
  selectedTotal.textContent = "Gesamt: 0,00 Std.";

  const selectedHours = () => [...tourList.querySelectorAll("[data-tour-check]:checked")]
    .reduce((sum, check) => sum + Number(tourList.querySelector(`[data-tour-hours="${check.dataset.tourCheck}"]`)?.value || 0), 0);
  const updateTotal = () => { selectedTotal.textContent = "Gesamt: " + formatHours(selectedHours()) + " Std."; };

  if (!state.tours.length) {
    const empty = document.createElement("p");
    empty.className = "module-placeholder";
    empty.textContent = "Bitte zuerst Touren in der Tourenliste anlegen.";
    tourList.append(empty);
  } else {
    state.tours.forEach(tour => {
      const card = document.createElement("div");
      card.className = "tour-check-card";
      const line = document.createElement("label");
      line.className = "tour-check-line";
      const check = document.createElement("input");
      check.type = "checkbox";
      check.dataset.tourCheck = tour.id;
      const name = document.createElement("strong");
      name.textContent = tour.number;
      line.append(check, name);
      const hours = makeField("Stunden", "hours-" + tour.id, "number", true, { min: 0, max: 24, step: 0.25 });
      hours.input.value = String(tour.hours);
      hours.input.dataset.tourHours = tour.id;
      hours.input.disabled = true;
      check.addEventListener("change", () => { hours.input.disabled = !check.checked; updateTotal(); });
      hours.input.addEventListener("input", updateTotal);
      card.append(line, hours.wrap);
      tourList.append(card);
    });
  }

  const specialTitle = document.createElement("h3");
  specialTitle.textContent = "Sonderfahrten";
  const specialList = document.createElement("div");
  specialList.className = "special-ride-list";
  const addSpecial = document.createElement("button");
  addSpecial.type = "button";
  addSpecial.className = "ra-button ra-button-secondary";
  addSpecial.textContent = "+ Sonderfahrt hinzufügen";
  const addSpecialField = () => {
    const row = document.createElement("div");
    row.className = "special-ride-row";
    const field = makeField("Stunden", "special-hours", "number", true, { min: 0, max: 24, step: 0.25 });
    field.input.dataset.specialHours = "true";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "ra-button ra-button-danger";
    remove.textContent = "Entfernen";
    remove.addEventListener("click", () => row.remove());
    row.append(field.wrap, remove);
    specialList.append(row);
  };
  addSpecial.addEventListener("click", addSpecialField);

  const notes = makeField("Notizen (optional)", "notes", "text", false);
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "ra-button ra-button-primary";
  submit.textContent = "Alle Touren speichern";

  form.append(datesBlock, driver.wrap, tourTitle, tourList, selectedTotal, specialTitle, specialList, addSpecial, notes.wrap, submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const employeeId = driver.input.value;
    if (!employeeId) return window.alert("Bitte einen Fahrer auswählen.");
    const dates = [...new Set([...dateRows.querySelectorAll("[data-work-date]")].map(x => x.value).filter(Boolean))];
    if (!dates.length) return window.alert("Bitte mindestens einen Arbeitstag auswählen.");
    if (dates.length !== dateRows.querySelectorAll("[data-work-date]").length) return window.alert("Bitte jedes Datumsfeld ausfüllen.");
    const chosen = [...tourList.querySelectorAll("[data-tour-check]:checked")].map(check => {
      const tour = state.tours.find(x => x.id === check.dataset.tourCheck);
      const hours = Number(tourList.querySelector(`[data-tour-hours="${check.dataset.tourCheck}"]`).value);
      return { number: tour?.number, hours };
    });
    const special = [...specialList.querySelectorAll("[data-special-hours]")].map(x => Number(x.value));
    if (!chosen.length && !special.length) return window.alert("Bitte mindestens eine Tour auswählen oder eine Sonderfahrt hinzufügen.");
    if ([...chosen.map(x => x.hours), ...special].some(x => !Number.isFinite(x) || x < 0 || x > 24)) return window.alert("Bitte die Stunden prüfen. Zulässig sind 0 bis 24 Stunden.");
    const rows = [];
    const duplicates = [];
    dates.forEach(date => {
      chosen.forEach(tour => {
        if (state.shifts.some(x => x.driverId === employeeId && x.date === date && x.tour === tour.number)) {
          duplicates.push(date + " — " + tour.number);
        } else {
          rows.push({ id: crypto.randomUUID(), date, driverId: employeeId, tour: tour.number, hours: tour.hours, notes: notes.input.value.trim() });
        }
      });
      let next = state.shifts.filter(x => x.driverId === employeeId && x.date === date && /^Sonderfahrt(?: \d+)?$/i.test(x.tour))
        .reduce((max, x) => Math.max(max, Number(x.tour.match(/(\d+)$/)?.[1] || 1)), 0) + 1;
      special.forEach(hours => rows.push({ id: crypto.randomUUID(), date, driverId: employeeId, tour: "Sonderfahrt " + next++, hours, notes: notes.input.value.trim() }));
    });
    if (!rows.length) return window.alert("Alle ausgewählten Touren sind bereits erfasst. Es wurden keine Duplikate gespeichert.");
    state.shifts.push(...rows);
    if (!persist()) { state.shifts.splice(-rows.length); return; }
    renderHours(root);
    window.alert("Gespeichert: " + rows.length + " Einträge." + (duplicates.length ? " Übersprungen: " + duplicates.length + " doppelte Einträge." : ""));
  });

  root.append(form, sectionTitle("Erfasste Arbeitszeiten"));
  const rows = [...state.shifts].sort((a, b) => b.date.localeCompare(a.date)).map(x => ({
    date: x.date, driver: state.drivers.find(d => d.id === x.driverId)?.name || "Unbekannt",
    tour: x.tour, hours: formatHours(x.hours), notes: x.notes || ""
  }));
  root.append(createTable([
    { key: "date", label: "Datum" }, { key: "driver", label: "Fahrer" },
    { key: "tour", label: "Tour" }, { key: "hours", label: "Stunden" }, { key: "notes", label: "Notizen" }
  ], rows, "Noch keine Arbeitszeiten erfasst."));
}

function renderDrivers(root) {
  root.append(sectionTitle("Fahrer anlegen"));
  const form = document.createElement("form");
  form.className = "simple-entry-form";
  const number = makeField("Personalnummer", "number");
  const name = makeField("Fahrername", "name");
  form.append(number.wrap, name.wrap);
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "ra-button ra-button-primary";
  submit.textContent = "Fahrer hinzufügen";
  form.append(submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const no = number.input.value.trim(), value = name.input.value.trim();
    if (!no || !value) return;
    if (state.drivers.some(x => x.number.toLowerCase() === no.toLowerCase() || x.name.toLowerCase() === value.toLowerCase())) {
      window.alert("Personalnummer oder Fahrername ist bereits vorhanden.");
      return;
    }
    state.drivers.push({ id: crypto.randomUUID(), number: no, name: value });
    if (!persist()) state.drivers.pop();
    else renderDrivers(root);
  });
  root.append(form, sectionTitle("Fahrerliste"), createTable([
    { key: "number", label: "Personalnummer" }, { key: "name", label: "Fahrername" }
  ], [...state.drivers].sort((a, b) => a.name.localeCompare(b.name, "de")), "Noch keine Fahrer angelegt."));
}

function renderTours(root) {
  root.append(sectionTitle("Tour hinzufügen"));
  const form = document.createElement("form");
  form.className = "simple-entry-form";
  const number = makeField("Tourennummer", "number");
  const hours = makeField("Reguläre Stunden", "hours", "number", true, { min: 0, max: 24, step: 0.25 });
  form.append(number.wrap, hours.wrap);
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "ra-button ra-button-primary";
  submit.textContent = "Tour hinzufügen";
  form.append(submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const no = number.input.value.trim(), value = Number(hours.input.value);
    if (!no || !Number.isFinite(value) || value < 0 || value > 24) return;
    if (state.tours.some(x => x.number.toLowerCase() === no.toLowerCase())) return window.alert("Diese Tourennummer ist bereits vorhanden.");
    state.tours.push({ id: crypto.randomUUID(), number: no, hours: value });
    if (!persist()) state.tours.pop();
    else renderTours(root);
  });
  root.append(form, sectionTitle("Tourenliste"), createTable([
    { key: "number", label: "Tourennummer" }, { key: "hours", label: "Reguläre Stunden" }
  ], [...state.tours].sort((a, b) => a.number.localeCompare(b.number, "de", { numeric: true })), "Noch keine Touren angelegt."));
}

function renderReport(root) {
  root.append(sectionTitle("Monatsbericht"));
  const form = document.createElement("form");
  form.className = "report-filter";
  const now = new Date();
  const from = makeField("Von", "from", "date");
  const to = makeField("Bis", "to", "date");
  from.input.value = localDate(new Date(now.getFullYear(), now.getMonth(), 1));
  to.input.value = localDate(now);
  const driver = makeField("Fahrer", "driver", "text", true, {
    select: [{ value: "all", label: "Alle Fahrer" }, ...state.drivers.map(x => ({ value: x.id, label: x.name }))]
  });
  form.append(from.wrap, to.wrap, driver.wrap);
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "ra-button ra-button-primary";
  submit.textContent = "Bericht anzeigen";
  form.append(submit);
  const result = document.createElement("div");
  const calculate = () => {
    result.replaceChildren();
    if (from.input.value > to.input.value) {
      const error = document.createElement("p");
      error.className = "form-error";
      error.textContent = "Das Startdatum muss vor dem Enddatum liegen.";
      result.append(error);
      return;
    }
    const selected = state.shifts.filter(x => x.date >= from.input.value && x.date <= to.input.value && (driver.input.value === "all" || x.driverId === driver.input.value));
    const totals = new Map();
    selected.forEach(x => {
      const item = totals.get(x.driverId) || { shifts: 0, hours: 0 };
      item.shifts += 1; item.hours += Number(x.hours); totals.set(x.driverId, item);
    });
    const rows = [...totals.entries()].map(([id, value]) => ({
      driver: state.drivers.find(x => x.id === id)?.name || "Unbekannt",
      shifts: value.shifts, hours: formatHours(value.hours)
    })).sort((a, b) => a.driver.localeCompare(b.driver, "de"));
    const total = selected.reduce((sum, x) => sum + Number(x.hours), 0);
    const summary = document.createElement("p");
    summary.className = "report-total";
    summary.textContent = "Gesamtstunden: " + formatHours(total) + " | Einträge: " + selected.length;
    result.append(summary, createTable([
      { key: "driver", label: "Fahrer" }, { key: "shifts", label: "Einträge" }, { key: "hours", label: "Stunden gesamt" }
    ], rows, "Keine Arbeitszeiten in diesem Zeitraum."));
  };
  form.addEventListener("submit", event => { event.preventDefault(); calculate(); });
  driver.input.addEventListener("change", calculate);
  root.append(form, result);
  calculate();
}

function renderTourPharmacies(root) {
  root.append(sectionTitle("Touren & Apotheken"));
  const intro = document.createElement("p");
  intro.className = "module-placeholder";
  intro.textContent = "Die bestehenden Tourenseiten und die Apothekenverwaltung werden als eigener Migrationsschritt übernommen. Die bisherigen Tourenlinks bleiben bis dahin unverändert.";
  root.append(intro);
  const links = [
    ["Rezepttour 92121", "https://rateb91.github.io/tour-92121/"],
    ["Rezepttour 92113", "https://rateb91.github.io/tour-92121/tour-92113/"],
    ["Tour H594 – Samstag", "https://rateb91.github.io/tour-92121/tour-h594/"]
  ];
  const list = document.createElement("div");
  list.className = "tour-link-list";
  links.forEach(([label, url]) => {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label + " öffnen";
    list.append(link);
  });
  root.append(list);
}
