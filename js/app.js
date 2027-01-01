const root = document.querySelector("#app");

function showStartupError(error) {
  if (!root) return;
  const panel = document.createElement("section");
  panel.className = "startup-error";
  const title = document.createElement("h1");
  title.textContent = "Die Anwendung konnte nicht gestartet werden.";
  const message = document.createElement("p");
  message.textContent = error instanceof Error ? error.message : String(error);
  const details = document.createElement("pre");
  details.className = "startup-error-details";
  details.textContent = error instanceof Error ? (error.stack || "Kein Stacktrace verfügbar.") : "Unbekannter Fehler";
  const hint = document.createElement("p");
  hint.textContent = "Bitte senden Sie dem Administrator die vollständige Fehlermeldung einschließlich Details.";
  panel.append(title, message, details, hint);
  root.replaceChildren(panel);
  console.error("RA Transport startup error:", error);
}

import("./components/layout/index.js")
  .then(({ renderApp }) => {
    if (typeof renderApp !== "function") throw new Error("renderApp wurde nicht exportiert.");
    renderApp();
  })
  .catch(showStartupError);

window.addEventListener("error", event => {
  if (root && root.querySelector(".startup-error") === null && event.error) showStartupError(event.error);
});
window.addEventListener("unhandledrejection", event => showStartupError(event.reason));
