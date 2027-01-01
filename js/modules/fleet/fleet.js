const STORAGE_KEY = "ra-transport-2-demo-fleet-v1";
const initial = {
  vehicles: [
    { id: "demo-vehicle-1", plate: "DEMO-RA 101", model: "Transporter – Demo", tour: "92113", active: true },
    { id: "demo-vehicle-2", plate: "DEMO-RA 102", model: "Transporter – Demo", tour: "92121", active: true },
    { id: "demo-vehicle-3", plate: "DEMO-RA 103", model: "Kleintransporter – Demo", tour: "H594", active: false }
  ],
  stock: [
    { id: "demo-stock-1", name: "Kühlbox", quantity: 18, location: "Lager – Demo" },
    { id: "demo-stock-2", name: "Transportwanne", quantity: 3, location: "Lager – Demo" }
  ]
};
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.vehicles) && Array.isArray(saved.stock)) return saved;
  } catch {}
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return structuredClone(initial);
}
const state = load();
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
  catch { alert("Lokales Speichern fehlgeschlagen."); return false; }
}
function field(label, type = "text", value = "") {
  const wrap = document.createElement("label"); wrap.className = "ra-form-field";
  const caption = document.createElement("span"); caption.textContent = label;
  const input = document.createElement("input"); input.className = "ra-input"; input.type = type; input.value = value; input.required = true;
  wrap.append(caption, input); return { wrap, input };
}
function table(columns, rows, empty) {
  const wrap=document.createElement("div");wrap.className="table-wrap";
  const t=document.createElement("table"),head=document.createElement("thead"),hr=document.createElement("tr"),body=document.createElement("tbody");
  columns.forEach(x=>{const th=document.createElement("th");th.textContent=x;hr.append(th)});head.append(hr);
  rows.forEach(values=>{const tr=document.createElement("tr");values.forEach(value=>{const td=document.createElement("td");if(value instanceof Node)td.append(value);else td.textContent=String(value);tr.append(td)});body.append(tr)});
  if(!rows.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=columns.length;td.className="empty";td.textContent=empty;tr.append(td);body.append(tr)}
  t.append(head,body);wrap.append(t);return wrap;
}
export function renderFleet(root, selectedTab = "vehicles") {
  const heading=document.createElement("div");heading.className="page-intro";
  const title=document.createElement("h1");title.textContent="Fuhrpark";
  const intro=document.createElement("p");intro.textContent="Fahrzeuge, Tourenzuordnung, Werkstatt und Lager verwalten.";
  heading.append(title,intro);
  const notice=document.createElement("div");notice.className="demo-notice";notice.textContent="Demo-Modus: Fuhrparkdaten werden ausschließlich lokal in diesem Browser gespeichert.";
  const nav=document.createElement("div");nav.className="module-tabs";
  const panel=document.createElement("div");panel.className="module-panel";
  const tabs=[["vehicles","Fahrzeuge & Touren"],["workshop","Werkstatt & Lager"]];
  function draw(){
    nav.replaceChildren();tabs.forEach(([id,label])=>{const b=document.createElement("button");b.type="button";b.className="module-tab"+(id===selectedTab?" active":"");b.textContent=label;b.setAttribute("aria-pressed",String(id===selectedTab));b.addEventListener("click",()=>{selectedTab=id;draw()});nav.append(b)});
    panel.replaceChildren();if(selectedTab==="vehicles")renderVehicles(panel);else renderStock(panel);
  }
  root.append(heading,notice,nav,panel);draw();
}
function renderVehicles(root){
  const title=document.createElement("h2");title.className="section-title";title.textContent="Fahrzeuge & Touren";root.append(title);
  const form=document.createElement("form");form.className="shift-form";
  const plate=field("Kennzeichen"),model=field("Fahrzeug / Modell"),tour=field("Zugeordnete Tour");
  const submit=document.createElement("button");submit.type="submit";submit.className="ra-button ra-button-primary";submit.textContent="Fahrzeug hinzufügen";
  form.append(plate.wrap,model.wrap,tour.wrap,submit);
  form.addEventListener("submit",e=>{e.preventDefault();state.vehicles.push({id:crypto.randomUUID(),plate:plate.input.value.trim(),model:model.input.value.trim(),tour:tour.input.value.trim(),active:true});if(save())renderFleet(root,"vehicles")});
  const rows=state.vehicles.map(v=>{const status=document.createElement("span");status.textContent=v.active?"Aktiv":"Inaktiv";const actions=document.createElement("div");actions.className="table-actions";const toggle=document.createElement("button");toggle.type="button";toggle.className="ra-button ra-button-secondary";toggle.textContent=v.active?"Deaktivieren":"Aktivieren";toggle.addEventListener("click",()=>{v.active=!v.active;if(save())renderFleet(root,"vehicles")});actions.append(toggle);return [v.plate,v.model,v.tour,status,actions]});
  root.append(form,table(["Kennzeichen","Fahrzeug","Tour","Status","Aktion"],rows,"Noch keine Fahrzeuge vorhanden."));
}
function renderStock(root){
  const title=document.createElement("h2");title.className="section-title";title.textContent="Werkstatt & Lager";root.append(title);
  const form=document.createElement("form");form.className="shift-form";
  const name=field("Artikel / Ersatzteil"),qty=field("Bestand","number","1"),location=field("Lagerort","text","Lager");
  qty.input.min="0";qty.input.step="1";
  const submit=document.createElement("button");submit.type="submit";submit.className="ra-button ra-button-primary";submit.textContent="Artikel hinzufügen";
  form.append(name.wrap,qty.wrap,location.wrap,submit);
  form.addEventListener("submit",e=>{e.preventDefault();const quantity=Number(qty.input.value);if(!Number.isInteger(quantity)||quantity<0)return;state.stock.push({id:crypto.randomUUID(),name:name.input.value.trim(),quantity,location:location.input.value.trim()});if(save())renderFleet(root,"workshop")});
  const rows=state.stock.map(item=>{const actions=document.createElement("div");actions.className="table-actions";const adjust=document.createElement("button");adjust.type="button";adjust.className="ra-button ra-button-secondary";adjust.textContent="Bestand ändern";adjust.addEventListener("click",()=>{const value=prompt("Neuer Bestand für "+item.name,item.quantity);if(value===null)return;const next=Number(value);if(!Number.isInteger(next)||next<0){alert("Bitte eine ganze Zahl ab 0 eingeben.");return}item.quantity=next;if(save())renderFleet(root,"workshop")});actions.append(adjust);return [item.name,item.quantity,item.location,actions]});
  root.append(form,table(["Artikel","Bestand","Lagerort","Aktion"],rows,"Keine Lagerartikel vorhanden."));
}
