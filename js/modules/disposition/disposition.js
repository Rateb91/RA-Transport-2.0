import { createDataTable } from "../../components/ui/data-table.js";

const state = { shifts: [], drivers: [], tours: [] };
let activeTab = "hours";
const tabs = [
  ["hours", "Arbeitszeiten"],
  ["tours", "Tourenliste"],
  ["drivers", "Fahrer"],
  ["report", "Monatsbericht"],\n  ["tour-pharmacies", "Touren & Apotheken"]
];

export function renderDisposition(root, selectedTab = "hours") {\n  if (tabs.some(([id]) => id === selectedTab)) activeTab = selectedTab;
  const heading = document.createElement("div");
  heading.className = "page-intro";
  const title = document.createElement("h1");
  title.textContent = "Disposition";
  const subtitle = document.createElement("p");
  subtitle.textContent = "Arbeitszeiten, Touren und Fahrer verwalten";
  heading.append(title, subtitle);

  const nav = document.createElement("div");
  nav.className = "module-tabs";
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
    if (activeTab === "report") renderReport(panel);\n    if (activeTab === "tour-pharmacies") { panel.append(sectionTitle("Touren & Apotheken")); const note=document.createElement("p"); note.className="module-placeholder"; note.textContent="Dieser Bereich wird im nächsten Ausbauschritt übernommen."; panel.append(note); }
  };

  root.append(heading, nav, panel);
  draw();
}

function makeField(label, name, type = "text", required = true) {
  const wrap = document.createElement("label");
  wrap.className = "ra-form-field";
  const caption = document.createElement("span");
  caption.textContent = label;
  const input = document.createElement("input");
  input.className = "ra-input";
  input.type = type;
  input.name = name;
  input.required = required;
  wrap.append(caption, input);
  return { wrap, input };
}

function sectionTitle(text) {
  const title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = text;
  return title;
}

function renderHours(root) {
  root.append(sectionTitle("Arbeitszeiten erfassen"));
  const notice = document.createElement("div");
  notice.className = "demo-notice";
  notice.textContent = "Lokaler Demo-Modus: Einträge werden nur im Arbeitsspeicher dieses Browser-Tabs gehalten. Noch keine Verbindung zu Supabase.";
  root.append(notice);

  const form = document.createElement("form");
  form.className = "shift-form";
  const fields = [
    makeField("Datum", "date", "date"),
    makeField("Fahrer", "driver"),
    makeField("Tour", "tour"),
    makeField("Beginn", "start", "time"),
    makeField("Ende", "end", "time")
  ];
  fields[0].input.value = localDate();
  fields.forEach(field => form.append(field.wrap));
  const submit = document.createElement("button");
  submit.className = "ra-button ra-button-primary";
  submit.type = "submit";
  submit.textContent = "Arbeitszeit hinzufügen";
  form.append(submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const [date, driver, tour, start, end] = fields.map(field => field.input.value.trim());
    if (!driver || !tour || !date || !start || !end) return;
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    let minutes = eh * 60 + em - (sh * 60 + sm);
    if (minutes <= 0) minutes += 1440;
    if (minutes > 960) {
      window.alert("Bitte Arbeitszeit prüfen. Mehr als 16 Stunden werden nicht übernommen.");
      return;
    }
    state.shifts.push({ id: crypto.randomUUID(), date, driver, tour, start, end, hours: minutes / 60 });
    renderHours(root);
  });
  root.append(form, sectionTitle("Erfasste Arbeitszeiten"));
  root.append(createDataTable({
    columns: [
      { key: "date", label: "Datum" }, { key: "driver", label: "Fahrer" },
      { key: "tour", label: "Tour" }, { key: "start", label: "Beginn" },
      { key: "end", label: "Ende" }, { key: "hours", label: "Stunden" }
    ],
    rows: [...state.shifts].sort((a, b) => b.date.localeCompare(a.date)).map(x => ({ ...x, hours: x.hours.toFixed(2) })),
    emptyMessage: "Noch keine Arbeitszeiten erfasst."
  }));
}

function renderDrivers(root) {
  root.append(sectionTitle("Fahrer anlegen"));
  const form = document.createElement("form");
  form.className = "simple-entry-form";
  const name = makeField("Name des Fahrers", "name");
  const note = makeField("Interne Notiz (optional)", "note", "text", false);
  form.append(name.wrap, note.wrap);
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "ra-button ra-button-primary";
  submit.textContent = "Fahrer hinzufügen";
  form.append(submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const value = name.input.value.trim();
    if (!value) return;
    if (state.drivers.some(x => x.name.toLowerCase() === value.toLowerCase())) {
      window.alert("Dieser Fahrer ist bereits in der Demo-Liste vorhanden.");
      return;
    }
    state.drivers.push({ name: value, note: note.input.value.trim() });
    renderDrivers(root);
  });
  root.append(form, sectionTitle("Fahrerliste"), createDataTable({
    columns: [{ key: "name", label: "Fahrer" }, { key: "note", label: "Notiz" }],
    rows: state.drivers,
    emptyMessage: "Noch keine Fahrer hinzugefügt."
  }));
}

function renderTours(root) {
  root.append(sectionTitle("Tour anlegen"));
  const form = document.createElement("form");
  form.className = "simple-entry-form";
  const number = makeField("Tour-Nummer", "number");
  const description = makeField("Bezeichnung", "description");
  form.append(number.wrap, description.wrap);
  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "ra-button ra-button-primary";
  submit.textContent = "Tour hinzufügen";
  form.append(submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const no = number.input.value.trim();
    const desc = description.input.value.trim();
    if (!no || !desc) return;
    if (state.tours.some(x => x.number.toLowerCase() === no.toLowerCase())) {
      window.alert("Diese Tour-Nummer ist bereits vorhanden.");
      return;
    }
    state.tours.push({ number: no, description: desc });
    renderTours(root);
  });
  root.append(form, sectionTitle("Tourenliste"), createDataTable({
    columns: [{ key: "number", label: "Tour-Nummer" }, { key: "description", label: "Bezeichnung" }],
    rows: state.tours,
    emptyMessage: "Noch keine Touren hinzugefügt."
  }));
}

function renderReport(root) {
  root.append(sectionTitle("Monatsbericht"));
  const form = document.createElement("form");
  form.className = "report-filter";
  const from = makeField("Von", "from", "date");
  const to = makeField("Bis", "to", "date");
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  from.input.value = localDate(first);
  to.input.value = localDate(now);
  form.append(from.wrap, to.wrap);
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
    const selected = state.shifts.filter(x => x.date >= from.input.value && x.date <= to.input.value);
    const totals = new Map();
    selected.forEach(x => totals.set(x.driver, (totals.get(x.driver) || 0) + x.hours));
    const rows = [...totals.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([driver, hours]) => ({ driver, shifts: selected.filter(x => x.driver === driver).length, hours: hours.toFixed(2) }));
    const sum = selected.reduce((total, x) => total + x.hours, 0);
    const summary = document.createElement("p");
    summary.className = "report-total";
    summary.textContent = "Gesamtstunden im Zeitraum: " + sum.toFixed(2) + " | Einträge: " + selected.length;
    result.append(summary, createDataTable({
      columns: [{ key: "driver", label: "Fahrer" }, { key: "shifts", label: "Einträge" }, { key: "hours", label: "Stunden gesamt" }],
      rows,
      emptyMessage: "Keine Arbeitszeiten in diesem Zeitraum."
    }));
  };
  form.addEventListener("submit", event => { event.preventDefault(); calculate(); });
  root.append(form, result);
  calculate();
}

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
