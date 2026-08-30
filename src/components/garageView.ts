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
  const createName = document.getElementById("create-name-input");
  const createColor = document.getElementById("create-color-input");
  const updateName = document.getElementById("update-name-input");
  const updateColor = document.getElementById("update-color-input");

  if (createName instanceof HTMLInputElement) {
    createName.addEventListener("input", () => {
      state.createName = createName.value;
    });
  }
  if (createColor instanceof HTMLInputElement) {
    createColor.addEventListener("input", () => {
      state.createColor = createColor.value;
    });
  }
  if (updateName instanceof HTMLInputElement) {
    updateName.addEventListener("input", () => {
      state.updateName = updateName.value;
    });
  }
  if (updateColor instanceof HTMLInputElement) {
    updateColor.addEventListener("input", () => {
      state.updateColor = updateColor.value;
    });
  }

  document
    .getElementById("create-car-btn")
    ?.addEventListener("click", () => handleManualCreate(callbacks.onUpdate));
  document
    .getElementById("update-car-btn")
    ?.addEventListener("click", () => handleManualUpdate(callbacks.onUpdate));
  document
    .getElementById("generate-cars-btn")
    ?.addEventListener("click", () => handlePackGeneration(callbacks.onUpdate));
  document
    .getElementById("prev-page-btn")
    ?.addEventListener("click", () => handlePagination(-1, callbacks.onUpdate));
  document
    .getElementById("next-page-btn")
    ?.addEventListener("click", () => handlePagination(1, callbacks.onUpdate));
  document
    .getElementById("cars-list-container")
    ?.addEventListener("click", (e) =>
      handleTrackActionClick(e, callbacks.onUpdate),
    );
  document
    .getElementById("race-btn")
    ?.addEventListener("click", callbacks.onRace);
  document
    .getElementById("reset-btn")
    ?.addEventListener("click", callbacks.onReset);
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

async function handleTrackActionClick(
  e: MouseEvent,
  onUpdate: () => void,
): Promise<void> {
  if (!(e.target instanceof HTMLElement)) return;
  const target = e.target;
  const id = Number(target.getAttribute("data-id"));
  if (!id) return;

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
