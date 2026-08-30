import { state, CONSTANTS } from "../state";
import { createRandomCarsPack } from "../generator";
import { api } from "../api";
import { startCarEngine, stopCarEngine } from "../animation";
import type { Car } from "../types";

export function getGarageControlsTemplate(): string {
  const isUpdateDisabled = state.selectedCarId === null ? "disabled" : "";
  return `
    <div class="control-panel">
      <div class="control-row">
        <input type="text" id="create-name-input" placeholder="Car brand/model" value="${state.createName}">
        <input type="color" id="create-color-input" value="${state.createColor}">
        <button id="create-car-btn">Create</button>
      </div>
      <div class="control-row">
        <input type="text" id="update-name-input" placeholder="Select a car first" value="${state.updateName}" ${isUpdateDisabled}>
        <input type="color" id="update-color-input" value="${state.updateColor}" ${isUpdateDisabled}>
        <button id="update-car-btn" ${isUpdateDisabled}>Update</button>
      </div>
      <div class="control-row action-buttons">
        <button id="race-btn">Race</button>
        <button id="reset-btn">Reset</button>
        <button id="generate-cars-btn">Generate Cars (100)</button>
      </div>
    </div>
  `;
}

export function getCarTrackTemplate(car: Car): string {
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

interface GarageCallbacks {
  onUpdate: () => void;
  onRace: () => void;
  onReset: () => void;
}

export function setupGarageInputListeners(callbacks: GarageCallbacks): void {
  const container = document.getElementById("view-container");
  if (!container) return;

  container.addEventListener("input", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLInputElement) || state.currentView !== "garage")
      return;
    if (target.id === "create-name-input") state.createName = target.value;
    if (target.id === "create-color-input") state.createColor = target.value;
    if (target.id === "update-name-input") state.updateName = target.value;
    if (target.id === "update-color-input") state.updateColor = target.value;
  });

  container.addEventListener("click", async (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement) || state.currentView !== "garage")
      return;

    if (target.id === "create-car-btn")
      return handleManualCreate(callbacks.onUpdate);
    if (target.id === "update-car-btn")
      return handleManualUpdate(callbacks.onUpdate);
    if (target.id === "generate-cars-btn")
      return handlePackGeneration(callbacks.onUpdate);
    if (target.id === "prev-page-btn")
      return handlePagination(-1, callbacks.onUpdate);
    if (target.id === "next-page-btn")
      return handlePagination(1, callbacks.onUpdate);
    if (target.id === "race-btn") return callbacks.onRace();
    if (target.id === "reset-btn") return callbacks.onReset();

    const actionButton = target.closest("[data-id]");
    const id = actionButton
      ? Number(actionButton.getAttribute("data-id"))
      : null;
    if (!id) return;

    await handleTrackActionClick(target, id, callbacks.onUpdate);
  });
}

async function handleTrackActionClick(
  target: HTMLElement,
  id: number,
  onUpdate: () => void,
): Promise<void> {
  const carGraphic = document.getElementById(`car-graphic-${id}`);
  if (target.classList.contains("remove-car-btn")) {
    if (state.selectedCarId === id) {
      state.selectedCarId = null;
      state.updateName = "";
      state.updateColor = "#ffffff";
    }
    await api.deleteCar(id);
    onUpdate();
  } else if (target.classList.contains("select-car-btn")) {
    const car = state.garageCars.find((c) => c.id === id);
    if (car) {
      state.selectedCarId = car.id;
      state.updateName = car.name;
      state.updateColor = car.color;
      onUpdate();
    }
  } else if (target.classList.contains("engine-start-btn") && carGraphic) {
    await startCarEngine(id, carGraphic);
  } else if (target.classList.contains("engine-stop-btn") && carGraphic) {
    await stopCarEngine(id, carGraphic);
  }
}

async function handleManualCreate(onUpdate: () => void): Promise<void> {
  if (!state.createName.trim()) return;
  await api.createCar({ name: state.createName, color: state.createColor });
  state.createName = "";
  state.createColor = "#ffffff";
  onUpdate();
}

async function handleManualUpdate(onUpdate: () => void): Promise<void> {
  if (state.selectedCarId === null || !state.updateName.trim()) return;
  await api.updateCar(state.selectedCarId, {
    name: state.updateName,
    color: state.updateColor,
  });
  state.selectedCarId = null;
  state.updateName = "";
  state.updateColor = "#ffffff";
  onUpdate();
}

async function handlePackGeneration(onUpdate: () => void): Promise<void> {
  const carsPack = createRandomCarsPack();
  await Promise.all(carsPack.map((car) => api.createCar(car)));
  onUpdate();
}

function handlePagination(direction: number, onUpdate: () => void): void {
  const targetPage = state.garagePage + direction;
  const maxPage =
    Math.ceil(state.garageTotalCount / CONSTANTS.GARAGE_LIMIT) || 1;
  if (targetPage < 1 || targetPage > maxPage) return;
  state.garagePage = targetPage;
  onUpdate();
}

export function renderGarageScreen(container: HTMLElement): void {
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
}
