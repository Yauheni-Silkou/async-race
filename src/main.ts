import { state, CONSTANTS } from "./state";
import { createRandomCarsPack } from "./generator";
import { api } from "./api";
import type { Car } from "./types";
import { startCarEngine, stopCarEngine } from "./animation";
import { orchestratePageRace, orchestratePageReset } from "./race";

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
  loadGarageData();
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
  if (viewName === "garage") {
    loadGarageData();
  } else {
    loadWinnersData();
  }
}

async function loadGarageData(): Promise<void> {
  try {
    const { items, count } = await api.getCars(
      state.garagePage,
      CONSTANTS.GARAGE_LIMIT,
    );
    state.garageCars = items;
    state.garageTotalCount = count;
    updateActiveViewDOM();
  } catch (error) {
    console.error(error);
  }
}

async function loadWinnersData(): Promise<void> {
  try {
    const { items, count } = await api.getWinners(
      state.winnersPage,
      CONSTANTS.WINNERS_LIMIT,
      state.winnersSortBy,
      state.winnersSortOrder,
    );
    state.winnersTotalCount = count;
    state.winnersData = items;
    updateActiveViewDOM();
  } catch (error) {
    console.error(error);
  }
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

function getCarTrackTemplate(car: Car): string {
  return `
    <div class="car-track-row" id="car-row-${car.id}">
      <div class="car-management-actions">
        <button class="select-car-btn" data-id="${car.id}">Select</button>
        <button class="remove-car-btn" data-id="${car.id}">Remove</button>
        <strong class="car-title-label">${car.name}</strong>
      </div>
      <div class="car-racing-lane">
        <button class="engine-start-btn" id="start-engine-${car.id}" data-id="${car.id}">A</button>
        <button class="engine-stop-btn" id="stop-engine-${car.id}" data-id="${car.id}" disabled>B</button>
        <div class="car-model-graphic" id="car-graphic-${car.id}" style="fill: ${car.color}; width: 50px; display: inline-block;">
          <svg viewBox="0 0 100 50"><path d="M10,30 L20,10 L70,10 L85,30 L95,35 L95,45 L5,45 Z" /></svg>
        </div>
        <div class="finish-line-flag">🏁</div>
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

  document
    .getElementById("prev-page-btn")
    ?.addEventListener("click", () => handlePagination(-1));
  document
    .getElementById("next-page-btn")
    ?.addEventListener("click", () => handlePagination(1));

  document
    .getElementById("cars-list-container")
    ?.addEventListener("click", handleTrackActionClick);

  document
    .getElementById("race-btn")
    ?.addEventListener("click", orchestratePageRace);

  document
    .getElementById("reset-btn")
    ?.addEventListener("click", orchestratePageReset);
}

function handlePagination(direction: number): void {
  const targetPage = state.garagePage + direction;
  const maxPage =
    Math.ceil(state.garageTotalCount / CONSTANTS.GARAGE_LIMIT) || 1;

  if (targetPage < 1 || targetPage > maxPage) return;

  state.garagePage = targetPage;
  loadGarageData();
}

async function handleTrackActionClick(e: MouseEvent): Promise<void> {
  const target = e.target as HTMLElement;
  const id = Number(target.getAttribute("data-id"));
  if (!id) return;

  if (target.classList.contains("remove-car-btn")) {
    await api.deleteCar(id);
    loadGarageData();
  }
  const carGraphic = document.getElementById(`car-graphic-${id}`);
  if (target.classList.contains("remove-car-btn")) {
    await api.deleteCar(id);
    loadGarageData();
  } else if (target.classList.contains("engine-start-btn") && carGraphic) {
    await startCarEngine(id, carGraphic);
  } else if (target.classList.contains("engine-stop-btn") && carGraphic) {
    await stopCarEngine(id, carGraphic);
  }
}

async function handleMassGeneration(): Promise<void> {
  const carsPack = createRandomCarsPack();
  await Promise.all(carsPack.map((car) => api.createCar(car)));
  loadGarageData();
}

function updateActiveViewDOM(): void {
  const container = document.getElementById("view-container");
  if (!container) return;

  if (state.currentView === "garage") {
    const tracksHtml = state.garageCars
      .map((car) => getCarTrackTemplate(car))
      .join("");
    const maxPage =
      Math.ceil(state.garageTotalCount / CONSTANTS.GARAGE_LIMIT) || 1;

    container.innerHTML = `
      <div class="view-screen">
        ${getGarageControlsTemplate()}
        <h1>Garage (${state.garageTotalCount} cars total)</h1>
        <h2>Page #${state.garagePage} of ${maxPage}</h2>
        <div id="cars-list-container">${tracksHtml}</div>
        <div class="pagination-controls">
          <button id="prev-page-btn" ${state.garagePage === 1 ? "disabled" : ""}>Prev</button>
          <button id="next-page-btn" ${state.garagePage >= maxPage ? "disabled" : ""}>Next</button>
        </div>
      </div>
    `;
    setupGarageInputListeners();
  } else {
    container.innerHTML = `<div class="view-screen"><h1>Winners (${state.winnersTotalCount} records total)</h1></div>`;
  }
}

renderAppShell();
