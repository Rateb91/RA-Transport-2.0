import { createDataTable } from "../../components/ui/data-table.js";

const STORAGE_KEY = "ra-transport-2-demo-disposition-v1";
const state = loadState();
const PHARMACY_BASE = {
  "92113": [["Bertrandis-Apotheke","Hochstraße 54, 45657 Recklinghausen"],["Apoland Apotheke","Lange Straße 54, 44579 Castrop-Rauxel"],["Flora Apotheke","Lange Straße 85, 44579 Castrop-Rauxel"],["Ickerner Markt Apotheke","Ickerner Straße 54, 44581 Castrop-Rauxel"],["Burg Apotheke Henrichenburg","Freiheitstraße 17, 44581 Castrop-Rauxel"],["Kristall Apotheke","Lambertstraße 2, 44581 Castrop-Rauxel"],["Glückauf Apotheke","Wittener Straße 60, 45711 Datteln"],["Apotheke im centr-o-med","Heibeckstraße 30, 45711 Datteln"],["Bären-Apotheke am Markt","Neumarkt 3, 45711 Datteln"],["Barbara-Apotheke","Ludwigstraße 13, 45739 Oer-Erkenschwick"],["Bären Apotheke","Schaumburgstraße 4a, 45657 Recklinghausen"],["Lambertus Apotheke","Lembecker Straße 3, 45721 Haltern am See"],["Finken Apotheke OHG","Finkenstraße 61–63, 45772 Marl"],["Finken Apotheke im Klinikpark OHG","Lipper Weg 9, 45770 Marl"],["Finken Apotheke an der Bergstraße OHG","Bergstraße 167, 45770 Marl"],["Stern Apotheke im Kaufland","Marler Stern 57, 45768 Marl"],["Finken Apotheke am Marien-Hospital OHG","Hervester Straße 55, 45768 Marl"],["ABC-Apotheke","Langenbochumer Straße 202, 45701 Herten"],["Glückauf Apotheke","Langenbochumer Straße 190, 45701 Herten"],["Bären Apotheke","Theodor-Heuss-Straße 2, 45699 Herten"]],
  "92121": [["Anno-Apotheke","Frankfurter Straße 703, 51107 Köln"],["Avicenna-Apotheke","Rösrather Straße 2, 51107 Köln"],["Königsforst-Apotheke","Rösrather Straße 663, 51107 Köln"],["Apotheke Rath-Heumar","Rösrather Straße 588, 51107 Köln"],["Apotheke 1Plus","Frankfurter Straße 589, 51145 Köln"],["Zollturm Apotheke","Schmittgasse 37, 51143 Köln"],["Alte Apotheke","Heidestraße 5, 51147 Köln"],["Pius Apotheke","Hauptstraße 198, 53842 Troisdorf"],["Elefanten Apotheke","Freiheitsstraße 2, 53842 Troisdorf"],["Vitalis Apotheke","Spicher Straße 101, 53844 Troisdorf"],["LINDA - Apotheke am oberen Stadttor","Kölner Str. 62 A, 53840 Troisdorf"],["Ursula Apotheke","Kölner Straße 3, 53840 Troisdorf"],["Valentin Apotheke","Burgstraße 6, 53757 Sankt Augustin"],["Apotheke zur alten Post","Hauptstraße 51, 51503 Rösrath"]],
  "H594": [["Westfalen Apotheke","Riemker Straße 13, 44809 Bochum"],["Apotheke im Kaufland","Ottostraße 40, 44867 Bochum"],["Gertrudis Apotheke","Alter Markt 1, 44866 Bochum"],["Glückauf-Apotheke","Wattenscheider Hellweg 94, 44869 Bochum"],["Mark Apotheke","Karl-Friedrich-Straße 123, 44795 Bochum"],["Apotheke im Uni-Center","Querenburger Höhe 123, 44801 Bochum"],["Kompass Apotheke","Frielinghausstraße 8, 44803 Bochum"],["farma-plus Apotheke Glückauf","Herner Straße 349, 44807 Bochum"]]
};
const PHARMACY_STORAGE_KEY = "ra-transport-2-demo-pharmacy-overrides";
function loadPharmacyOverrides() {
  try { const value = JSON.parse(localStorage.getItem(PHARMACY_STORAGE_KEY) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
}
let pharmacyOverrides = loadPharmacyOverrides();
function savePharmacyOverrides() {
  try { localStorage.setItem(PHARMACY_STORAGE_KEY, JSON.stringify(pharmacyOverrides)); return true; }
  catch { window.alert("Die Apothekenänderung konnte lokal nicht gespeichert werden."); return false; }
}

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

function createDemoState() {
  const today = localDate();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = localDate(yesterdayDate);
  const drivers = [
    { id: "demo-driver-1", name: "Demo-Fahrer 1", number: "DEMO-001", active: true },
    { id: "demo-driver-2", name: "Demo-Fahrer 2", number: "DEMO-002", active: true }
  ];
  const tours = [
    { id: "demo-tour-92113", number: "92113", hours: 7.5, active: true },
    { id: "demo-tour-92121", number: "92121", hours: 8, active: true },
    { id: "demo-tour-H594", number: "H594", hours: 6, active: true }
  ];
  const shifts = [
    { id: "demo-shift-1", date: yesterday, driverId: drivers[0].id, tour: "92113", hours: 7.5, notes: "Beispieldatensatz – keine Echtdaten" },
    { id: "demo-shift-2", date: yesterday, driverId: drivers[1].id, tour: "92121", hours: 8, notes: "Beispieldatensatz – keine Echtdaten" },
    { id: "demo-shift-3", date: today, driverId: drivers[0].id, tour: "H594", hours: 6, notes: "Beispieldatensatz – keine Echtdaten" }
  ];
  return { shifts, drivers, tours };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const demo = createDemoState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
      return demo;
    }
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return createDemoState();
    return {
      shifts: Array.isArray(saved.shifts) ? saved.shifts : [],
      drivers: Array.isArray(saved.drivers) ? saved.drivers : [],
      tours: Array.isArray(saved.tours) ? saved.tours : []
    };
  } catch {
    return createDemoState();
  }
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

  const driverOptions = [{ value: "", label: "Fahrer auswählen" }, ...state.drivers.filter(x => x.active !== false).map(x => ({ value: x.id, label: x.name }))];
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

  const activeTours = state.tours.filter(x => x.active !== false);
  if (!activeTours.length) {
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
    root.replaceChildren(); renderHours(root);
    window.alert("Gespeichert: " + rows.length + " Einträge." + (duplicates.length ? " Übersprungen: " + duplicates.length + " doppelte Einträge." : ""));
  });

  root.append(form, sectionTitle("Erfasste Arbeitszeiten"));
  renderShiftRecords(root);
}

function renderShiftRecords(root) {
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const table = document.createElement("table");
  const head = document.createElement("thead");
  const header = document.createElement("tr");
  ["Datum", "Fahrer", "Tour", "Stunden", "Notizen", "Aktionen"].forEach(label => {
    const th = document.createElement("th"); th.textContent = label; header.append(th);
  });
  head.append(header);
  const body = document.createElement("tbody");
  const sorted = [...state.shifts].sort((a, b) => b.date.localeCompare(a.date) || a.tour.localeCompare(b.tour, "de", { numeric: true }));
  if (!sorted.length) {
    const row = document.createElement("tr"), cell = document.createElement("td");
    cell.colSpan = 6; cell.className = "empty"; cell.textContent = "Noch keine Arbeitszeiten erfasst.";
    row.append(cell); body.append(row);
  }
  sorted.forEach(entry => {
    const row = document.createElement("tr");
    const values = [
      entry.date,
      state.drivers.find(x => x.id === entry.driverId)?.name || "Unbekannt",
      entry.tour, formatHours(entry.hours), entry.notes || ""
    ];
    values.forEach(value => { const td = document.createElement("td"); td.textContent = value; row.append(td); });
    const actions = document.createElement("td");
    actions.className = "table-actions";
    const edit = document.createElement("button");
    edit.type = "button"; edit.className = "ra-button ra-button-secondary"; edit.textContent = "Bearbeiten";
    edit.addEventListener("click", () => {
      const existing = body.querySelector("[data-edit-row]");
      if (existing) existing.remove();
      const editRow = document.createElement("tr"); editRow.dataset.editRow = entry.id;
      const cell = document.createElement("td"); cell.colSpan = 6;
      const editForm = document.createElement("form"); editForm.className = "shift-edit-form";
      const date = makeField("Datum", "date", "date"); date.input.value = entry.date;
      const driver = makeField("Fahrer", "driver", "text", true, { select: state.drivers.map(x => ({ value: x.id, label: x.name })) });
      driver.input.value = entry.driverId;
      const tour = makeField("Tour / Fahrt", "tour"); tour.input.value = entry.tour;
      const hours = makeField("Stunden", "hours", "number", true, { min: 0, max: 24, step: 0.25 }); hours.input.value = String(entry.hours);
      const notes = makeField("Notizen", "notes", "text", false); notes.input.value = entry.notes || "";
      const save = document.createElement("button"); save.type = "submit"; save.className = "ra-button ra-button-primary"; save.textContent = "Änderungen speichern";
      const cancel = document.createElement("button"); cancel.type = "button"; cancel.className = "ra-button ra-button-secondary"; cancel.textContent = "Abbrechen";
      cancel.addEventListener("click", () => editRow.remove());
      editForm.append(date.wrap, driver.wrap, tour.wrap, hours.wrap, notes.wrap, save, cancel);
      editForm.addEventListener("submit", event => {
        event.preventDefault();
        const value = Number(hours.input.value), newTour = tour.input.value.trim();
        if (!date.input.value || !driver.input.value || !newTour || !Number.isFinite(value) || value < 0 || value > 24) {
          window.alert("Bitte alle Pflichtfelder und die Stunden prüfen."); return;
        }
        const duplicate = state.shifts.some(x => x.id !== entry.id && x.driverId === driver.input.value && x.date === date.input.value && x.tour.toLowerCase() === newTour.toLowerCase());
        if (duplicate) { window.alert("Für diesen Fahrer ist diese Tour an diesem Tag bereits erfasst."); return; }
        const previous = { ...entry };
        Object.assign(entry, { date: date.input.value, driverId: driver.input.value, tour: newTour, hours: value, notes: notes.input.value.trim() });
        if (!persist()) Object.assign(entry, previous);
        else renderHours(root);
      });
      cell.append(editForm); editRow.append(cell); row.after(editRow);
    });
    const remove = document.createElement("button");
    remove.type = "button"; remove.className = "ra-button ra-button-danger"; remove.textContent = "Löschen";
    remove.addEventListener("click", () => {
      if (!window.confirm("Arbeitszeiteintrag " + entry.date + " / " + entry.tour + " wirklich löschen?")) return;
      const index = state.shifts.findIndex(x => x.id === entry.id);
      if (index < 0) return;
      const [deleted] = state.shifts.splice(index, 1);
      if (!persist()) state.shifts.splice(index, 0, deleted);
      else renderHours(root);
    });
    actions.append(edit, remove); row.append(actions); body.append(row);
  });
  table.append(head, body); wrap.append(table); root.append(wrap);
}

function renderDrivers(root) {
  root.append(sectionTitle("Fahrer anlegen"));
  const form = document.createElement("form");
  form.className = "simple-entry-form";
  const number = makeField("Personalnummer", "number");
  const name = makeField("Fahrername", "name");
  form.append(number.wrap, name.wrap);
  const submit = document.createElement("button");
  submit.type = "submit"; submit.className = "ra-button ra-button-primary"; submit.textContent = "Fahrer hinzufügen";
  form.append(submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const no = number.input.value.trim(), value = name.input.value.trim();
    if (!no || !value) return;
    if (state.drivers.some(x => x.number.toLowerCase() === no.toLowerCase() || x.name.toLowerCase() === value.toLowerCase())) {
      window.alert("Personalnummer oder Fahrername ist bereits vorhanden."); return;
    }
    const driver = { id: crypto.randomUUID(), number: no, name: value, active: true };
    state.drivers.push(driver);
    if (!persist()) state.drivers.pop();
    else root.replaceChildren(); renderDrivers(root);
  });
  root.append(form, sectionTitle("Fahrerliste"));
  const wrap = document.createElement("div"); wrap.className = "table-wrap";
  const table = document.createElement("table"), head = document.createElement("thead"), hr = document.createElement("tr"), body = document.createElement("tbody");
  ["Personalnummer", "Fahrername", "Status", "Aktionen"].forEach(label => { const th = document.createElement("th"); th.textContent = label; hr.append(th); });
  head.append(hr);
  [...state.drivers].sort((a,b)=>a.name.localeCompare(b.name,"de")).forEach(driver => {
    const row = document.createElement("tr");
    [driver.number, driver.name, driver.active === false ? "Inaktiv" : "Aktiv"].forEach(value => { const td = document.createElement("td"); td.textContent = value; row.append(td); });
    const actions = document.createElement("td"); actions.className = "table-actions";
    const edit = document.createElement("button"); edit.type = "button"; edit.className = "ra-button ra-button-secondary"; edit.textContent = "Bearbeiten";
    edit.addEventListener("click", () => {
      const old = body.querySelector("[data-driver-edit]"); if (old) old.remove();
      const editRow = document.createElement("tr"); editRow.dataset.driverEdit = driver.id;
      const cell = document.createElement("td"); cell.colSpan = 4;
      const editForm = document.createElement("form"); editForm.className = "shift-edit-form";
      const no = makeField("Personalnummer", "number"); no.input.value = driver.number;
      const fullName = makeField("Fahrername", "name"); fullName.input.value = driver.name;
      const active = makeField("Status", "active", "text", true, { select: [{value:"true",label:"Aktiv"},{value:"false",label:"Inaktiv"}] }); active.input.value = String(driver.active !== false);
      const save = document.createElement("button"); save.type = "submit"; save.className = "ra-button ra-button-primary"; save.textContent = "Speichern";
      const cancel = document.createElement("button"); cancel.type = "button"; cancel.className = "ra-button ra-button-secondary"; cancel.textContent = "Abbrechen"; cancel.addEventListener("click",()=>editRow.remove());
      editForm.append(no.wrap,fullName.wrap,active.wrap,save,cancel);
      editForm.addEventListener("submit",event=>{
        event.preventDefault(); const newNo=no.input.value.trim(),newName=fullName.input.value.trim();
        if(!newNo||!newName)return;
        if(state.drivers.some(x=>x.id!==driver.id&&(x.number.toLowerCase()===newNo.toLowerCase()||x.name.toLowerCase()===newName.toLowerCase()))){window.alert("Personalnummer oder Fahrername ist bereits vorhanden.");return;}
        const previous={...driver}; Object.assign(driver,{number:newNo,name:newName,active:active.input.value==="true"});
        if(!persist())Object.assign(driver,previous);else root.replaceChildren(); renderDrivers(root);
      });
      cell.append(editForm);editRow.append(cell);row.after(editRow);
    });
    const toggle = document.createElement("button"); toggle.type = "button"; toggle.className = "ra-button ra-button-secondary"; toggle.textContent = driver.active === false ? "Aktivieren" : "Deaktivieren";
    toggle.addEventListener("click",()=>{
      const previous=driver.active;driver.active=driver.active===false;
      if(!persist())driver.active=previous;else root.replaceChildren(); renderDrivers(root);
    });
    actions.append(edit,toggle);row.append(actions);body.append(row);
  });
  if(!state.drivers.length){const row=document.createElement("tr"),cell=document.createElement("td");cell.colSpan=4;cell.className="empty";cell.textContent="Noch keine Fahrer angelegt.";row.append(cell);body.append(row);}
  table.append(head,body);wrap.append(table);root.append(wrap);
}

function renderTours(root) {
  root.append(sectionTitle("Tour hinzufügen"));
  const form = document.createElement("form"); form.className = "simple-entry-form";
  const number = makeField("Tourennummer", "number");
  const hours = makeField("Reguläre Stunden", "hours", "number", true, { min: 0, max: 24, step: 0.25 });
  form.append(number.wrap, hours.wrap);
  const submit = document.createElement("button"); submit.type = "submit"; submit.className = "ra-button ra-button-primary"; submit.textContent = "Tour hinzufügen"; form.append(submit);
  form.addEventListener("submit", event => {
    event.preventDefault(); const no = number.input.value.trim(), value = Number(hours.input.value);
    if (!no || !Number.isFinite(value) || value < 0 || value > 24) return;
    if (state.tours.some(x => x.number.toLowerCase() === no.toLowerCase())) return window.alert("Diese Tourennummer ist bereits vorhanden.");
    const tour = { id: crypto.randomUUID(), number: no, hours: value, active: true };
    state.tours.push(tour); if (!persist()) state.tours.pop(); else root.replaceChildren(); renderTours(root);
  });
  root.append(form, sectionTitle("Tourenliste"));
  const wrap=document.createElement("div");wrap.className="table-wrap";
  const table=document.createElement("table"),head=document.createElement("thead"),hr=document.createElement("tr"),body=document.createElement("tbody");
  ["Tourennummer","Reguläre Stunden","Status","Aktionen"].forEach(label=>{const th=document.createElement("th");th.textContent=label;hr.append(th)});head.append(hr);
  [...state.tours].sort((a,b)=>a.number.localeCompare(b.number,"de",{numeric:true})).forEach(tour=>{
    const row=document.createElement("tr");
    [tour.number,formatHours(tour.hours),tour.active===false?"Inaktiv":"Aktiv"].forEach(value=>{const td=document.createElement("td");td.textContent=value;row.append(td)});
    const actions=document.createElement("td");actions.className="table-actions";
    const edit=document.createElement("button");edit.type="button";edit.className="ra-button ra-button-secondary";edit.textContent="Bearbeiten";
    edit.addEventListener("click",()=>{
      const old=body.querySelector("[data-tour-edit]");if(old)old.remove();
      const editRow=document.createElement("tr");editRow.dataset.tourEdit=tour.id;const cell=document.createElement("td");cell.colSpan=4;
      const editForm=document.createElement("form");editForm.className="shift-edit-form";
      const no=makeField("Tourennummer","number");no.input.value=tour.number;
      const duration=makeField("Reguläre Stunden","hours","number",true,{min:0,max:24,step:.25});duration.input.value=String(tour.hours);
      const active=makeField("Status","active","text",true,{select:[{value:"true",label:"Aktiv"},{value:"false",label:"Inaktiv"}]});active.input.value=String(tour.active!==false);
      const save=document.createElement("button");save.type="submit";save.className="ra-button ra-button-primary";save.textContent="Speichern";
      const cancel=document.createElement("button");cancel.type="button";cancel.className="ra-button ra-button-secondary";cancel.textContent="Abbrechen";cancel.addEventListener("click",()=>editRow.remove());
      editForm.append(no.wrap,duration.wrap,active.wrap,save,cancel);
      editForm.addEventListener("submit",event=>{
        event.preventDefault();const newNo=no.input.value.trim(),newHours=Number(duration.input.value);
        if(!newNo||!Number.isFinite(newHours)||newHours<0||newHours>24)return;
        if(state.tours.some(x=>x.id!==tour.id&&x.number.toLowerCase()===newNo.toLowerCase())){window.alert("Diese Tourennummer ist bereits vorhanden.");return;}
        const previous={...tour};Object.assign(tour,{number:newNo,hours:newHours,active:active.input.value==="true"});
        if(!persist())Object.assign(tour,previous);else root.replaceChildren(); renderTours(root);
      });
      cell.append(editForm);editRow.append(cell);row.after(editRow);
    });
    const toggle=document.createElement("button");toggle.type="button";toggle.className="ra-button ra-button-secondary";toggle.textContent=tour.active===false?"Aktivieren":"Deaktivieren";
    toggle.addEventListener("click",()=>{const previous=tour.active;tour.active=tour.active===false;if(!persist())tour.active=previous;else renderTours(root)});
    actions.append(edit,toggle);row.append(actions);body.append(row);
  });
  if(!state.tours.length){const row=document.createElement("tr"),cell=document.createElement("td");cell.colSpan=4;cell.className="empty";cell.textContent="Noch keine Touren angelegt.";row.append(cell);body.append(row);}
  table.append(head,body);wrap.append(table);root.append(wrap);
}

function renderReport(root) {
  root.append(sectionTitle("Monatsbericht"));
  const form=document.createElement("form");form.className="report-filter";
  const now=new Date(),from=makeField("Von","from","date"),to=makeField("Bis","to","date");
  from.input.value=localDate(new Date(now.getFullYear(),now.getMonth(),1));to.input.value=localDate(now);
  const driver=makeField("Fahrer","driver","text",true,{select:[{value:"all",label:"Alle Fahrer"},...state.drivers.map(x=>({value:x.id,label:x.name}))]});
  form.append(from.wrap,to.wrap,driver.wrap);
  const submit=document.createElement("button");submit.type="submit";submit.className="ra-button ra-button-primary";submit.textContent="Bericht anzeigen";form.append(submit);
  const result=document.createElement("div");
  let reportRows=[];
  const exportButton=document.createElement("button");exportButton.type="button";exportButton.className="ra-button ra-button-secondary";exportButton.textContent="CSV exportieren";exportButton.hidden=true;
  exportButton.addEventListener("click",()=>{
    if(!reportRows.length)return;
    const columns=["Datum","Fahrer","Personalnummer","Tour","Stunden","Notizen"];
    const lines=[columns,...reportRows.map(x=>[x.date,x.driver,x.driverNumber,x.tour,x.hours,x.notes])];
    const csv="\uFEFF"+lines.map(row=>row.map(value=>'"'+String(value??"").replace(/"/g,'""')+'"').join(";")).join("\r\n");
    const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="RA-Transport-Monatsbericht-"+from.input.value+"-"+to.input.value+".csv";
    document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);
  });
  const calculate=()=>{
    result.replaceChildren();reportRows=[];
    if(!from.input.value||!to.input.value||from.input.value>to.input.value){
      const error=document.createElement("p");error.className="form-error";error.textContent="Bitte einen gültigen Zeitraum auswählen. Das Startdatum muss vor dem Enddatum liegen.";result.append(error);exportButton.hidden=true;return;
    }
    const selected=state.shifts.filter(x=>x.date>=from.input.value&&x.date<=to.input.value&&(driver.input.value==="all"||x.driverId===driver.input.value));
    reportRows=selected.map(x=>({
      date:x.date,driver:state.drivers.find(d=>d.id===x.driverId)?.name||"Unbekannt",
      driverNumber:state.drivers.find(d=>d.id===x.driverId)?.number||"",
      tour:x.tour,hours:formatHours(x.hours),notes:x.notes||""
    })).sort((a,b)=>a.date.localeCompare(b.date)||a.driver.localeCompare(b.driver,"de")||a.tour.localeCompare(b.tour,"de",{numeric:true}));
    const total=selected.reduce((sum,x)=>sum+Number(x.hours),0);
    const summary=document.createElement("p");summary.className="report-total";
    summary.textContent="Gesamtstunden: "+formatHours(total)+" | Einträge: "+selected.length+" | Zeitraum: "+from.input.value+" bis "+to.input.value;
    result.append(summary,sectionTitle("Zusammenfassung nach Fahrer"));
    const driverTotals=new Map();
    selected.forEach(x=>{const key=x.driverId;const item=driverTotals.get(key)||{count:0,hours:0};item.count++;item.hours+=Number(x.hours);driverTotals.set(key,item)});
    const driverRows=[...driverTotals.entries()].map(([id,v])=>({driver:state.drivers.find(x=>x.id===id)?.name||"Unbekannt",count:v.count,hours:formatHours(v.hours)})).sort((a,b)=>a.driver.localeCompare(b.driver,"de"));
    result.append(createTable([{key:"driver",label:"Fahrer"},{key:"count",label:"Einträge"},{key:"hours",label:"Stunden gesamt"}],driverRows,"Keine Arbeitszeiten in diesem Zeitraum."));
    result.append(sectionTitle("Aufschlüsselung nach Tour"));
    const tourTotals=new Map();
    selected.forEach(x=>{const key=x.driverId+"|"+x.tour;const item=tourTotals.get(key)||{driver:x.driverId,tour:x.tour,count:0,hours:0};item.count++;item.hours+=Number(x.hours);tourTotals.set(key,item)});
    const tourRows=[...tourTotals.values()].map(x=>({driver:state.drivers.find(d=>d.id===x.driver)?.name||"Unbekannt",tour:x.tour,count:x.count,hours:formatHours(x.hours)})).sort((a,b)=>a.driver.localeCompare(b.driver,"de")||a.tour.localeCompare(b.tour,"de",{numeric:true}));
    result.append(createTable([{key:"driver",label:"Fahrer"},{key:"tour",label:"Tour"},{key:"count",label:"Einträge"},{key:"hours",label:"Stunden"}],tourRows,"Keine Toureneinträge vorhanden."));
    result.append(sectionTitle("Einzelbuchungen"));
    result.append(createTable([{key:"date",label:"Datum"},{key:"driver",label:"Fahrer"},{key:"tour",label:"Tour"},{key:"hours",label:"Stunden"},{key:"notes",label:"Notizen"}],reportRows,"Keine Einzelbuchungen vorhanden."));
    exportButton.hidden=!reportRows.length;
  };
  form.addEventListener("submit",event=>{event.preventDefault();calculate()});
  driver.input.addEventListener("change",calculate);from.input.addEventListener("change",calculate);to.input.addEventListener("change",calculate);
  root.append(form,exportButton,result);calculate();
}

function renderTourPharmacies(root) {
  root.append(sectionTitle("Touren & Apotheken"));
  const tourLinks = [
    { id: "92121", label: "Rezepttour 92121", url: "https://rateb91.github.io/tour-92121/" },
    { id: "92113", label: "Rezepttour 92113", url: "https://rateb91.github.io/tour-92121/tour-92113/" },
    { id: "H594", label: "Tour H594 – Samstag", url: "https://rateb91.github.io/tour-92121/tour-h594/" }
  ];
  const cards = document.createElement("div");
  cards.className = "pharmacy-tour-cards";
  tourLinks.forEach(tour => {
    const card = document.createElement("article");
    card.className = "pharmacy-tour-card";
    const title = document.createElement("h3"); title.textContent = tour.label;
    const link = document.createElement("a"); link.href = tour.url; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "Tourseite öffnen";
    const count = document.createElement("p"); count.className = "muted";
    count.textContent = (PHARMACY_BASE[tour.id]?.length || 0) + " Apotheken in der übernommenen Ausgangsliste";
    card.append(title, count, link); cards.append(card);
  });
  root.append(cards, sectionTitle("Apothekenverwaltung"));
  const layout = document.createElement("div"); layout.className = "pharmacy-admin-layout";
  const left = document.createElement("div"); left.className = "pharmacy-admin-left";
  const right = document.createElement("div"); right.className = "pharmacy-admin-right";
  const tourTitle = document.createElement("h3"); tourTitle.textContent = "Tour auswählen";
  const tourButtons = document.createElement("div"); tourButtons.className = "pharmacy-tour-choices";
  let selectedTour = "92121";
  const search = document.createElement("input"); search.type = "search"; search.className = "ra-input"; search.placeholder = "Apothekenname, Nummer oder Adresse suchen";
  search.setAttribute("aria-label", "Apotheke suchen");
  const addButton = document.createElement("button"); addButton.type = "button"; addButton.className = "ra-button ra-button-primary"; addButton.textContent = "+ Neue Apotheke hinzufügen";
  const form = document.createElement("form"); form.className = "pharmacy-edit-form"; form.hidden = true;
  const number = makeField("Position / Apothekennummer", "pharmacy-number", "number", true, { min: 1, max: 999, step: 1 });
  const name = makeField("Name der Apotheke", "pharmacy-name");
  const address = makeField("Adresse", "pharmacy-address");
  const save = document.createElement("button"); save.type = "submit"; save.className = "ra-button ra-button-primary"; save.textContent = "Apotheke speichern";
  const cancel = document.createElement("button"); cancel.type = "button"; cancel.className = "ra-button ra-button-secondary"; cancel.textContent = "Abbrechen";
  form.append(number.wrap, name.wrap, address.wrap, save, cancel);
  const status = document.createElement("p"); status.className = "muted"; status.setAttribute("aria-live", "polite");
  const list = document.createElement("div"); list.className = "pharmacy-list";
  let editingKey = "";

  const baseItems = tour => (PHARMACY_BASE[tour] || []).map((item, index) => ({ number: index + 1, name: item[0], address: item[1], key: "base:" + tour + ":" + (index + 1), isBase: true }));
  const itemsForTour = () => {
    const base = baseItems(selectedTour);
    const overrides = pharmacyOverrides.filter(x => x.tour === selectedTour);
    const map = new Map(overrides.map(x => [Number(x.number), x]));
    const max = Math.max(base.length, ...overrides.map(x => Number(x.number)), 0);
    const items = [];
    for (let n = 1; n <= max; n++) {
      const item = map.get(n) || base.find(x => x.number === n);
      if (item) items.push({ ...item, number: n, key: item.id || item.key, isBase: !item.id });
    }
    return items;
  };
  const closeForm = () => { editingKey = ""; form.reset(); number.input.disabled = false; form.hidden = true; addButton.hidden = false; save.textContent = "Apotheke speichern"; };
  const renderList = () => {
    list.replaceChildren();
    const term = search.value.trim().toLocaleLowerCase("de");
    const items = itemsForTour().filter(item => !term || String(item.number).includes(term) || item.name.toLocaleLowerCase("de").includes(term) || item.address.toLocaleLowerCase("de").includes(term));
    if (!items.length) { const empty = document.createElement("p"); empty.className = "module-placeholder"; empty.textContent = "Keine passende Apotheke gefunden."; list.append(empty); return; }
    items.forEach(item => {
      const card = document.createElement("details"); card.className = "pharmacy-list-item";
      const summary = document.createElement("summary");
      const heading = document.createElement("strong"); heading.textContent = String(item.number).padStart(2, "0") + " · " + item.name;
      const hint = document.createElement("span"); hint.textContent = "Details"; summary.append(heading, hint);
      const body = document.createElement("div"); body.className = "pharmacy-list-details";
      const addr = document.createElement("p"); addr.textContent = item.address;
      const actions = document.createElement("div"); actions.className = "pharmacy-actions";
      const edit = document.createElement("button"); edit.type = "button"; edit.className = "ra-button ra-button-secondary"; edit.textContent = "Bearbeiten";
      edit.addEventListener("click", () => {
        editingKey = item.key; number.input.value = String(item.number); number.input.disabled = true; name.input.value = item.name; address.input.value = item.address;
        form.hidden = false; addButton.hidden = true; save.textContent = "Änderungen speichern"; status.textContent = "Bearbeitung: Apotheke " + item.number;
        form.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      actions.append(edit);
      if (!item.isBase) {
        const remove = document.createElement("button"); remove.type = "button"; remove.className = "ra-button ra-button-danger"; remove.textContent = "Löschen";
        remove.addEventListener("click", () => {
          if (!window.confirm("Apotheke " + item.number + " aus Tour " + selectedTour + " löschen?")) return;
          const previous = pharmacyOverrides;
          const remaining = itemsForTour().filter(x => x.number !== item.number);
          const before = pharmacyOverrides.filter(x => x.tour !== selectedTour || Number(x.number) < item.number);
          const shifted = remaining.filter(x => x.number >= item.number).map(x => ({
            id: crypto.randomUUID(), tour: selectedTour, number: x.number - 1, name: x.name, address: x.address
          }));
          pharmacyOverrides = [...before, ...shifted];
          if (!savePharmacyOverrides()) pharmacyOverrides = previous;
          else { status.textContent = "Apotheke gelöscht; die nachfolgenden Positionen wurden neu nummeriert."; renderList(); }
        });
        actions.append(remove);
      }
      body.append(addr, actions); card.append(summary, body); list.append(card);
    });
  };
  tourLinks.forEach(tour => {
    const button = document.createElement("button"); button.type = "button"; button.className = "pharmacy-tour-choice"; button.textContent = tour.label;
    button.setAttribute("aria-pressed", String(tour.id === selectedTour));
    button.addEventListener("click", () => { selectedTour = tour.id; closeForm(); [...tourButtons.children].forEach((x, i) => x.setAttribute("aria-pressed", String(tourLinks[i].id === selectedTour))); renderList(); });
    tourButtons.append(button);
  });
  addButton.addEventListener("click", () => {
    editingKey = ""; form.reset(); number.input.disabled = false; number.input.value = String(itemsForTour().reduce((max, x) => Math.max(max, x.number), 0) + 1);
    form.hidden = false; addButton.hidden = true; save.textContent = "Apotheke hinzufügen"; status.textContent = "Neue Apotheke für Tour " + selectedTour;
  });
  cancel.addEventListener("click", () => { closeForm(); status.textContent = ""; });
  search.addEventListener("input", renderList);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const targetNumber = Number(number.input.value), pharmacyName = name.input.value.trim(), pharmacyAddress = address.input.value.trim();
    if (!Number.isInteger(targetNumber) || targetNumber < 1 || targetNumber > 999 || !pharmacyName || !pharmacyAddress) return;
    const previous = pharmacyOverrides;
    if (editingKey && editingKey.startsWith("base:")) {
      const [, tour, rawNumber] = editingKey.split(":");
      const baseNumber = Number(rawNumber);
      pharmacyOverrides = [...pharmacyOverrides.filter(x => !(x.tour === tour && Number(x.number) === baseNumber)), { id: crypto.randomUUID(), tour, number: baseNumber, name: pharmacyName, address: pharmacyAddress }];
    } else if (editingKey) {
      pharmacyOverrides = pharmacyOverrides.map(x => x.id === editingKey ? { ...x, name: pharmacyName, address: pharmacyAddress } : x);
    } else {
      const existing = itemsForTour();
      if (targetNumber > existing.length + 1) { status.textContent = "Bitte eine Position zwischen 1 und " + (existing.length + 1) + " wählen."; return; }
      const shifted = existing.filter(x => x.number >= targetNumber).sort((a, b) => b.number - a.number);
      const next = pharmacyOverrides.filter(x => x.tour !== selectedTour);
      pharmacyOverrides.filter(x => x.tour === selectedTour && x.number < targetNumber).forEach(x => next.push(x));
      shifted.forEach(item => next.push({ id: crypto.randomUUID(), tour: selectedTour, number: item.number + 1, name: item.name, address: item.address }));
      next.push({ id: crypto.randomUUID(), tour: selectedTour, number: targetNumber, name: pharmacyName, address: pharmacyAddress });
      pharmacyOverrides = next;
    }
    if (!savePharmacyOverrides()) { pharmacyOverrides = previous; return; }
    closeForm(); status.textContent = "Apothekendaten lokal gespeichert."; renderList();
  });
  left.append(tourTitle, tourButtons, addButton, form);
  right.append(search, status, list);
  layout.append(left, right); root.append(layout);
  renderList();
}
