import { state } from "./state";
import { createRandomCarsPack } from "./generator";
import { api } from "./api";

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
    <main id="view-container"></main>
  `;
  setupNavigationListeners();
  updateActiveViewDOM();
}

function setupNavigationListeners(): void {
  document
    .getElementById("nav-garage-btn")
    ?.addEventListener("click", () => switchView("garage"));
  document
    .getElementById("nav-winners-btn")
    ?.addEventListener("click", () => switchView("winners"));
}

function switchView(viewName: "garage" | "winners"): void {
  state.currentView = viewName;
  updateActiveViewDOM();
}

function getGarageControlsTemplate(): string {
  return `
    <div class="control-panel">
      <div class="control-row">
        <input type="text" id="create-name-input" placeholder="Car brand/model" value="${state.createName}">
        <input type="color" id="create-color-input" value="${state.createColor}">
        <button id="create-car-btn">Create</button>
      </div>
      <div class="control-row">
        <input type="text" id="update-name-input" placeholder="Select a car first" value="${state.updateName}" disabled>
        <input type="color" id="update-color-input" value="${state.updateColor}" disabled>
        <button id="update-car-btn" disabled>Update</button>
      </div>
      <div class="control-row action-buttons">
        <button id="race-btn">Race</button>
        <button id="reset-btn">Reset</button>
        <button id="generate-cars-btn">Generate Cars (100)</button>
      </div>
    </div>
  `;
}

function setupGarageInputListeners(): void {
  const createName = document.getElementById(
    "create-name-input",
  ) as HTMLInputElement | null;
  const createColor = document.getElementById(
    "create-color-input",
  ) as HTMLInputElement | null;

  createName?.addEventListener("input", () => {
    state.createName = createName.value;
  });
  createColor?.addEventListener("input", () => {
    state.createColor = createColor.value;
  });

  document
    .getElementById("generate-cars-btn")
    ?.addEventListener("click", handleMassGeneration);
}

async function handleMassGeneration(): Promise<void> {
  const carsPack = createRandomCarsPack();
  await Promise.all(carsPack.map((car) => api.createCar(car)));
  alert("100 Random Cars successfully created in database!");
  updateActiveViewDOM();
}

function updateActiveViewDOM(): void {
  const container = document.getElementById("view-container");
  if (!container) return;

  if (state.currentView === "garage") {
    container.innerHTML = `
      <div class="view-screen">
        ${getGarageControlsTemplate()}
        <h1>Garage (${state.garageTotalCount} cars total)</h1>
        <h2>Page #${state.garagePage}</h2>
        <div id="cars-list-container"><!-- Car tracks grid will render here --></div>
        <div class="pagination-controls">
          <button id="prev-page-btn">Prev</button>
          <button id="next-page-btn">Next</button>
        </div>
      </div>
    `;
    setupGarageInputListeners();
  } else {
    container.innerHTML = `
      <div class="view-screen">
        <h1>Winners (${state.winnersTotalCount} records total)</h1>
        <h2>Page #${state.winnersPage}</h2>
      </div>
    `;
  }
}

renderAppShell();
