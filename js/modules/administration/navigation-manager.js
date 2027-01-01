const STORAGE_KEY = "ra-transport-navigation-v1";
const defaults = [
  { id: "dashboard", name: "Dashboard", parent: null },
  { id: "disposition", name: "Disposition", parent: null },
  { id: "hours", name: "Arbeitszeiten", parent: "disposition" },
  { id: "tour-list", name: "Tourenliste", parent: "disposition" },
  { id: "drivers", name: "Fahrer", parent: "disposition" },
  { id: "tour-pharmacies", name: "Touren & Apotheken", parent: "disposition" },
  { id: "monthly-report", name: "Monatsbericht", parent: "disposition" },
  { id: "fleet", name: "Fuhrpark", parent: null },
  { id: "vehicles", name: "Fahrzeuge & Touren", parent: "fleet" },
  { id: "workshop", name: "Werkstatt & Lager", parent: "fleet" },
  { id: "billing", name: "Abrechnung", parent: null },
  { id: "special-trips", name: "Sonderfahrten", parent: "billing" },
  { id: "zipmend", name: "Zipmend", parent: "billing" },
  { id: "finance", name: "Finanzen", parent: "billing" },
  { id: "tour-prices", name: "Tourpreise", parent: "finance" },
  { id: "extras-deductions", name: "Zuschläge & Abzüge", parent: "finance" },
  { id: "monthly-settlement", name: "Monatsabrechnung", parent: "finance" },
  { id: "invoices", name: "Rechnungen", parent: "finance" },
  { id: "subcontractors", name: "Subunternehmer", parent: "finance" },
  { id: "administration", name: "Verwaltung", parent: null },
  { id: "users-rights", name: "Benutzer & Rechte", parent: "administration" }
];

function loadItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length && saved.every(x => x && typeof x.id === "string" && typeof x.name === "string")) return saved;
  } catch {}
  return defaults.map(x => ({ ...x }));
}
function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
function makeSelect(label, options) {
  const wrap = document.createElement("label");
  wrap.className = "ra-form-field";
  const caption = document.createElement("span");
  caption.textContent = label;
  const select = document.createElement("select");
  select.className = "ra-input";
  options.forEach(({ value, text }) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = text;
    select.append(option);
  });
  wrap.append(caption, select);
  return { wrap, select };
}
function descendants(items, id) {
  const found = new Set([id]);
  let changed = true;
  while (changed) {
    changed = false;
    items.forEach(item => {
      if (item.parent && found.has(item.parent) && !found.has(item.id)) {
        found.add(item.id);
        changed = true;
      }
    });
  }
  return found;
}
function renderTree(items, parent = null, level = 0) {
  const ul = document.createElement("ul");
  ul.className = "nav-tree-list";
  ul.style.setProperty("--tree-level", level);
  items.filter(item => item.parent === parent).forEach(item => {
    const li = document.createElement("li");
    li.className = "nav-tree-item";
    const line = document.createElement("div");
    line.className = "nav-tree-line";
    const name = document.createElement("span");
    name.textContent = item.name;
    const type = document.createElement("small");
    type.textContent = parent === null ? "Hauptbereich" : "Unterbereich";
    line.append(name, type);
    li.append(line);
    if (items.some(x => x.parent === item.id)) li.append(renderTree(items, item.id, level + 1));
    ul.append(li);
  });
  return ul;
}

export function renderNavigationManager(root) {
  let items = loadItems();
  const heading = document.createElement("div");
  const title = document.createElement("h1");
  title.textContent = "Menüstruktur verwalten";
  const intro = document.createElement("p");
  intro.textContent = "Menüpunkte auswählen und als Hauptbereich oder Unterbereich neu zuordnen.";
  heading.append(title, intro);

  const panel = document.createElement("section");
  panel.className = "module-panel nav-manager";
  const form = document.createElement("form");
  form.className = "nav-manager-form";
  const itemField = makeSelect("Menüpunkt", []);
  const typeField = makeSelect("Neue Position", [
    { value: "root", text: "Hauptbereich" },
    { value: "child", text: "Unterbereich" }
  ]);
  const parentField = makeSelect("Übergeordneter Bereich", []);
  const submit = document.createElement("button");
  submit.className = "ra-button ra-button-primary";
  submit.type = "submit";
  submit.textContent = "Änderung übernehmen";
  const status = document.createElement("p");
  status.className = "nav-manager-status";
  form.append(itemField.wrap, typeField.wrap, parentField.wrap, submit);

  const previewTitle = document.createElement("h2");
  previewTitle.className = "section-title";
  previewTitle.textContent = "Vorschau der Menüstruktur";
  const preview = document.createElement("div");
  preview.className = "nav-tree";
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "ra-button ra-button-secondary";
  reset.textContent = "Ursprüngliche Struktur wiederherstellen";
  reset.addEventListener("click", () => {
    items = defaults.map(x => ({ ...x }));
    saveItems(items);
    status.textContent = "Ursprüngliche Menüstruktur wiederhergestellt.";
    draw();
  });

  function draw() {
    itemField.select.replaceChildren();
    items.forEach(item => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.name;
      itemField.select.append(option);
    });
    updateParents();
    preview.replaceChildren(renderTree(items));
  }
  function updateParents() {
    const selected = itemField.select.value;
    const blocked = selected ? descendants(items, selected) : new Set();
    parentField.select.replaceChildren();
    const rootOption = document.createElement("option");
    rootOption.value = "";
    rootOption.textContent = "— Hauptbereich —";
    parentField.select.append(rootOption);
    items.filter(x => !blocked.has(x.id)).forEach(item => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.name;
      parentField.select.append(option);
    });
    const isChild = typeField.select.value === "child";
    parentField.wrap.hidden = !isChild;
    if (isChild && !parentField.select.value) parentField.select.value = items.find(x => x.id !== selected && x.parent === null)?.id || "";
  }
  itemField.select.addEventListener("change", updateParents);
  typeField.select.addEventListener("change", updateParents);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const selected = items.find(x => x.id === itemField.select.value);
    if (!selected) return;
    if (typeField.select.value === "root") {
      selected.parent = null;
    } else {
      const parent = parentField.select.value;
      if (!parent || parent === selected.id || descendants(items, selected.id).has(parent)) {
        status.textContent = "Bitte اختر قسماً أباً صالحاً لتجنب إنشاء حلقة في القائمة.";
        return;
      }
      selected.parent = parent;
    }
    saveItems(items);
    status.textContent = "تم حفظ التعديل على هذا المتصفح.";
    draw();
  });
  panel.append(form, status, previewTitle, preview, reset);
  root.append(heading, panel);
  draw();
}
