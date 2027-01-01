import { createDataTable } from "../../components/ui/data-table.js";

const state = { shifts: [] };
let activeTab = "hours";

const tabs = [
  ["hours", "Arbeitszeiten"],
  ["tours", "Tourenliste"],
  ["drivers", "Fahrer"],
  ["report", "Monatsbericht"]
];

export function renderDisposition(root) {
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
      button.addEventListener("click", () => { activeTab = id; draw(); });
      nav.append(button);
    });
    panel.replaceChildren();
    if (activeTab === "hours") renderHours(panel);
    if (activeTab === "tours") renderInfo(panel, "Tourenliste", "Die vorhandenen Touren werden nach Prüfung der bestehenden Datenbank angebunden.");
    if (activeTab === "drivers") renderInfo(panel, "Fahrerverwaltung", "Fahrerstammdaten werden erst nach Prüfung der vorhandenen Tabellen und Berechtigungen geladen.");
    if (activeTab === "report") renderInfo(panel, "Monatsbericht", "Der Monatsbericht wird mit frei wählbarem Zeitraum und Summen je Fahrer aufgebaut.");
  };

  root.append(heading, nav, panel);
  draw();
}

function renderHours(root) {
  const title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = "Arbeitszeiten erfassen";
  const notice = document.createElement("div");
  notice.className = "demo-notice";
  notice.textContent = "Lokaler Testmodus: Einträge bleiben nur bis zum Neuladen dieser Seite erhalten. Es werden keine Daten in Supabase gespeichert.";

  const form = document.createElement("form");
  form.className = "shift-form";
  const fields = [
    ["Datum", "date", "date"],
    ["Fahrer", "driver", "text"],
    ["Tour", "tour", "text"],
    ["Beginn", "start", "time"],
    ["Ende", "end", "time"]
  ];
  const inputs = {};
  fields.forEach(([label, name, type]) => {
    const wrap = document.createElement("label");
    wrap.className = "ra-form-field";
    const caption = document.createElement("span");
    caption.textContent = label;
    const input = document.createElement("input");
    input.className = "ra-input";
    input.type = type;
    input.name = name;
    input.required = true;
    if (name === "date") input.value = new Date().toISOString().slice(0, 10);
    inputs[name] = input;
    wrap.append(caption, input);
    form.append(wrap);
  });
  const submit = document.createElement("button");
  submit.className = "ra-button ra-button-primary";
  submit.type = "submit";
  submit.textContent = "Arbeitszeit hinzufügen";
  form.append(submit);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const start = inputs.start.value.split(":").map(Number);
    const end = inputs.end.value.split(":").map(Number);
    let minutes = (end[0] * 60 + end[1]) - (start[0] * 60 + start[1]);
    if (minutes <= 0) minutes += 24 * 60;
    if (minutes > 16 * 60) {
      window.alert("Bitte Arbeitszeit prüfen. Mehr als 16 Stunden werden nicht übernommen.");
      return;
    }
    state.shifts.push({
      date: inputs.date.value,
      driver: inputs.driver.value.trim(),
      tour: inputs.tour.value.trim(),
      start: inputs.start.value,
      end: inputs.end.value,
      hours: (minutes / 60).toFixed(2)
    });
    renderHours(root);
  });

  const listTitle = document.createElement("h2");
  listTitle.className = "section-title";
  listTitle.textContent = "Erfasste Arbeitszeiten";
  const table = createDataTable({
    columns: [
      { key: "date", label: "Datum" },
      { key: "driver", label: "Fahrer" },
      { key: "tour", label: "Tour" },
      { key: "start", label: "Beginn" },
      { key: "end", label: "Ende" },
      { key: "hours", label: "Stunden" }
    ],
    rows: [...state.shifts].sort((a, b) => b.date.localeCompare(a.date)),
    emptyMessage: "Noch keine Arbeitszeiten erfasst."
  });
  root.append(title, notice, form, listTitle, table);
}

function renderInfo(root, titleText, description) {
  const title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = titleText;
  const text = document.createElement("p");
  text.className = "module-placeholder";
  text.textContent = description;
  root.append(title, text);
}
