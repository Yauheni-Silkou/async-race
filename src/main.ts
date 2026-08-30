import "./styles/main.css";
import { state, CONSTANTS } from "./state";
import { api } from "./api";
import {
  getGarageControlsTemplate,
  getCarTrackTemplate,
  setupGarageInputListeners,
} from "./components/garageView";
import {
  getWinnerRowTemplate,
  setupWinnersInputListeners,
} from "./components/winnersView";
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

  document
    .getElementById("nav-garage-btn")
    ?.addEventListener("click", () => switchView("garage"));
  document
    .getElementById("nav-winners-btn")
    ?.addEventListener("click", () => switchView("winners"));
  switchView("garage");
}

function switchView(viewName: "garage" | "winners"): void {
  state.currentView = viewName;
  loadActiveViewData();
}

async function loadActiveViewData(): Promise<void> {
  try {
    if (state.currentView === "garage") {
      const { items, count } = await api.getCars(
        state.garagePage,
        CONSTANTS.GARAGE_LIMIT,
      );
      state.garageCars = items;
      state.garageTotalCount = count;
    } else {
      const { items, count } = await api.getWinners(
        state.winnersPage,
        CONSTANTS.WINNERS_LIMIT,
        state.winnersSortBy,
        state.winnersSortOrder,
      );
      state.winnersTotalCount = count;
      state.winnersData = items;
    }
    updateActiveViewDOM();
  } catch (error) {
    console.error(error);
  }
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
    setupGarageInputListeners({
      onUpdate: loadActiveViewData,
      onRace: orchestratePageRace,
      onReset: orchestratePageReset,
    });
  } else {
    const rowsHtml = state.winnersData
      .map((winner, index) => getWinnerRowTemplate(winner, index))
      .join("");
    const maxPage =
      Math.ceil(state.winnersTotalCount / CONSTANTS.WINNERS_LIMIT) || 1;
    const sortIndicator = state.winnersSortOrder === "ASC" ? "▲" : "▼";

    container.innerHTML = `
      <div class="view-screen">
        <h1>Winners (${state.winnersTotalCount} records total)</h1>
        <h2>Page #${state.winnersPage} of ${maxPage}</h2>
        <table class="winners-data-table" border="1" style="width: 100%; border-collapse: collapse; table-layout: fixed;">
          <thead>
            <tr>
              <th style="width: 10%;">№</th>
              <th style="width: 20%;">Car Image</th>
              <th style="width: 35%;">Name</th>
              <th id="sort-wins-hdr" style="width: 15%; cursor: pointer;">Wins ${state.winnersSortBy === "wins" ? sortIndicator : ""}</th>
              <th id="sort-time-hdr" style="width: 20%; cursor: pointer;">Best Time (s) ${state.winnersSortBy === "time" ? sortIndicator : ""}</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || '<tr><td colspan="5" style="text-align: center;">No records yet.</td></tr>'}
          </tbody>
        </table>
        <div class="pagination-controls" style="margin-top: 20px;">
          <button id="prev-winner-page-btn" ${state.winnersPage === 1 ? "disabled" : ""}>Prev</button>
          <button id="next-winner-page-btn" ${state.winnersPage >= maxPage ? "disabled" : ""}>Next</button>
        </div>
      </div>
    `;
    setupWinnersInputListeners(loadActiveViewData);
  }
}

renderAppShell();
