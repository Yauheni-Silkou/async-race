import "./styles/main.css";
import { state, CONSTANTS } from "./state";
import { api } from "./api";
import {
  renderGarageScreen,
  setupGarageInputListeners,
} from "./components/garageView";
import {
  renderWinnersScreen,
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

  // Unified global view setups run EXACTLY ONCE here on the static shell root
  setupGarageInputListeners({
    onUpdate: loadActiveViewData,
    onRace: orchestratePageRace,
    onReset: orchestratePageReset,
  });
  setupWinnersInputListeners(loadActiveViewData);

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

    const container = document.getElementById("view-container");
    if (!container) return;

    if (state.currentView === "garage") {
      renderGarageScreen(container);
    } else {
      renderWinnersScreen(container);
    }
  } catch (error) {
    console.error(error);
  }
}

renderAppShell();
