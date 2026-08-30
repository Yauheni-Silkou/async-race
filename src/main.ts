import { state } from "./state";

function renderAppShell(): void {
  const appRoot = document.getElementById("app");
  if (!appRoot) return;

  appRoot.innerHTML = `
    <header class="app-header">
      <nav class="navigation-panel">
        <button id="nav-garage-btn" class="nav-button">To Garage</button>
        <button id="nav-winners-btn" class="nav-button">To Winners</button>
      </nav>
    </header>
    <main id="view-container">
      <!-- Active view screen content will be loaded here dynamically -->
    </main>
  `;

  setupNavigationListeners();
  updateActiveViewDOM();
}

function setupNavigationListeners(): void {
  const garageBtn = document.getElementById("nav-garage-btn");
  const winnersBtn = document.getElementById("nav-winners-btn");

  garageBtn?.addEventListener("click", () => switchView("garage"));
  winnersBtn?.addEventListener("click", () => switchView("winners"));
}

function switchView(viewName: "garage" | "winners"): void {
  state.currentView = viewName;
  updateActiveViewDOM();
}

function updateActiveViewDOM(): void {
  const container = document.getElementById("view-container");
  if (!container) return;

  if (state.currentView === "garage") {
    container.innerHTML = `
      <div class="view-screen">
        <h1>Garage View Mockup</h1>
        <p>Current Page: <strong>${state.garagePage}</strong></p>
        <span class="badge">Persistence Test Value: ${state.createColor}</span>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div class="view-screen">
        <h1>Winners Standings Mockup</h1>
        <p>Current Page: <strong>${state.winnersPage}</strong></p>
      </div>
    `;
  }
}

renderAppShell();
