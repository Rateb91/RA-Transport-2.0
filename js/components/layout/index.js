import { createHeader } from "./header.js";
import { createSidebar } from "./sidebar.js";
import { renderDashboard } from "../../modules/dashboard/dashboard.js";
import { renderDisposition } from "../../modules/disposition/disposition.js";
import { renderFleet } from "../../modules/fleet/fleet.js";
import { renderBilling } from "../../modules/billing/billing.js";
import { renderFinance } from "../../modules/finance/finance.js";
import { renderNavigationManager } from "../../modules/administration/navigation-manager.js";

const titles = {
  dashboard: "Dashboard",
  disposition: "Disposition",
  fleet: "Fuhrpark",
  billing: "Abrechnung",
  finance: "Finanzen",
  administration: "Verwaltung"
};

export function renderApp() {
  const root = document.querySelector("#app");
  if (!root) throw new Error("Missing #app");
  let active = "dashboard";
  let activeChild = "";
  const layout = document.createElement("div");
  layout.className = "app-layout";
  const main = document.createElement("main");
  main.className = "app-main";
  const content = document.createElement("section");
  content.className = "app-content";

  const navigate = (page, child = "") => {
    if (!titles[page]) return;
    active = page;
    activeChild = child;
    const sidebar = layout.querySelector(".app-sidebar");
    if (sidebar) sidebar.replaceWith(createSidebar(active, navigate));
    render();
  };

  function render() {
    content.replaceChildren();
    if (active === "dashboard") {
      renderDashboard(content, navigate);
      return;
    }
    if (active === "disposition") {
      renderDisposition(content, activeChild || "hours");
      return;
    }
    if (active === "fleet") {
      renderFleet(content, activeChild === "workshop" ? "workshop" : "vehicles");
      return;
    }
    if (active === "billing") {
      renderBilling(content, activeChild === "zipmend" ? "zipmend" : "special-trips");
      return;
    }
    if (active === "finance") {
      renderFinance(content, activeChild || "tour-prices");
      return;
    }
    if (active === "administration") {
      renderNavigationManager(content);
      return;
    }
    const heading = document.createElement("h1");
    heading.textContent = titles[active];
    const message = document.createElement("p");
    message.className = "placeholder";
    message.textContent = "Dieser Bereich wird schrittweise aufgebaut.";
    content.append(heading, message);
  }

  main.append(createHeader(), content);
  layout.append(createSidebar(active, navigate), main);
  root.replaceChildren(layout);
  render();
}
