import { createCard } from "../../components/ui/card.js";

const shortcuts = [
  { title: "Disposition", description: "Arbeitszeiten, Fahrer und Touren verwalten", page: "disposition", child: "hours" },
  { title: "Fuhrpark", description: "Fahrzeuge, Touren und Werkstatt", page: "fleet" },
  { title: "Abrechnung", description: "Sonderfahrten und Zipmend", page: "billing" },
  { title: "Finanzen", description: "Tourpreise, Abrechnung und Rechnungen", page: "finance" },
  { title: "Verwaltung", description: "Menüstruktur und Benutzerrechte", page: "administration" }
];

export function renderDashboard(root, onNavigate = () => {}) {
  const heading = document.createElement("div");
  heading.className = "dashboard-heading";
  const title = document.createElement("h1");
  title.textContent = "Dashboard";
  const intro = document.createElement("p");
  intro.textContent = "Zentrale Übersicht und Schnellzugriff auf die Bereiche von RA Transport.";
  heading.append(title, intro);

  const status = document.createElement("div");
  status.className = "demo-notice";
  status.textContent = "Projektstatus: Aufbauversion. Die Datenbank ist noch nicht verbunden; es werden keine Live-Kennzahlen angezeigt.";

  const overviewTitle = document.createElement("h2");
  overviewTitle.className = "section-title";
  overviewTitle.textContent = "Systemübersicht";
  const overview = document.createElement("div");
  overview.className = "dashboard-grid";
  [
    { title: "Datenbank", value: "Nicht verbunden", description: "Supabase-Anbindung steht noch aus." },
    { title: "Echte Betriebsdaten", value: "Nicht geladen", description: "Noch keine Live-Daten im Dashboard." },
    { title: "Projekt", value: "Aufbau", description: "Die Module werden schrittweise übernommen." }
  ].forEach(item => overview.append(createCard(item)));

  const shortcutsTitle = document.createElement("h2");
  shortcutsTitle.className = "section-title";
  shortcutsTitle.textContent = "Schnellzugriff";
  const shortcutsGrid = document.createElement("div");
  shortcutsGrid.className = "dashboard-shortcuts";
  shortcuts.forEach(item => {
    const card = document.createElement("article");
    card.className = "dashboard-shortcut";
    const name = document.createElement("h3");
    name.textContent = item.title;
    const description = document.createElement("p");
    description.textContent = item.description;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ra-button ra-button-secondary";
    button.textContent = "Bereich öffnen";
    button.addEventListener("click", () => onNavigate(item.page, item.child));
    card.append(name, description, button);
    shortcutsGrid.append(card);
  });

  const nextTitle = document.createElement("h2");
  nextTitle.className = "section-title";
  nextTitle.textContent = "Nächste Ausbauschritte";
  const nextList = document.createElement("ul");
  nextList.className = "dashboard-next-steps";
  ["Disposition vollständig übernehmen", "Fuhrpark-Funktionen aufbauen", "Benutzer und Rechte integrieren", "Supabase sicher anbinden und Datenmigration prüfen"].forEach(value => {
    const li = document.createElement("li");
    li.textContent = value;
    nextList.append(li);
  });

  root.append(heading, status, overviewTitle, overview, shortcutsTitle, shortcutsGrid, nextTitle, nextList);
}
