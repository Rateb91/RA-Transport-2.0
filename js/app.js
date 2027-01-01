const root = document.querySelector("#app");

function showStartupError(error) {
  if (!root) return;
  const panel = document.createElement("section");
  panel.className = "startup-error";
  const title = document.createElement("h1");
  title.textContent = "Die Anwendung konnte nicht gestartet werden.";
  const message = document.createElement("p");
  message.textContent = error instanceof Error ? error.message : String(error);
  const hint = document.createElement("p");
  hint.textContent = "Bitte laden Sie die Seite neu. Wenn der Fehler bleibt, senden Sie dem Administrator diese Fehlermeldung.";
  panel.append(title, message, hint);
  root.replaceChildren(panel);
  console.error("RA Transport startup error:", error);
}

import("./components/layout/index.js")
  .then(({ renderApp }) => renderApp())
  .catch(showStartupError);
