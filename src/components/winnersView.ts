import { state, CONSTANTS } from "../state";
import type { Winner, Car } from "../types";

interface HydratedWinnerRow extends Winner {
  car?: Car;
}

export function getWinnerRowTemplate(
  winner: HydratedWinnerRow,
  index: number,
): string {
  const sequentialNum =
    (state.winnersPage - 1) * CONSTANTS.WINNERS_LIMIT + index + 1;
  const carName = winner.car?.name || "Unknown Car";
  const carColor = winner.car?.color || "#ffffff";

  return `
    <tr class="table-row-item">
      <td>${sequentialNum}</td>
      <td>
        <div class="winner-model-graphic" style="fill: ${carColor}; width: 40px; display: inline-block;">
          <svg viewBox="0 0 100 40" xmlns="http://w3.org">
            <ellipse cx="50" cy="35" rx="42" ry="4" fill="${carColor}" opacity="0.6" style="filter: blur(2px);" />
            <path d="M 2,12 L 10,12 L 11,18 L 6,18 Z" fill="#090d16" stroke="#ffffff" stroke-width="1" />
            <path d="M 97,26 Q 94,15 83,14 L 64,10 Q 54,0 36,0 L 19,11 Q 4,15 2,26 L 3,32 Q 8,32 13,32 L 87,32 Z" />
            <circle cx="24" cy="30" r="7" fill="#090d16" stroke="#ffffff" stroke-width="1.5"/>
            <circle cx="24" cy="30" r="3" fill="#64748b"/>
            <circle cx="76" cy="30" r="7" fill="#090d16" stroke="#ffffff" stroke-width="1.5"/>
            <circle cx="76" cy="30" r="3" fill="#64748b"/>
          </svg>
        </div>
      </td>
      <td><strong>${carName}</strong></td>
      <td>${winner.wins}</td>
      <td><span class="badge time-badge">${winner.time}s</span></td>
    </tr>
  `;
}

export function renderWinnersScreen(container: HTMLElement): void {
  const rowsHtml = state.winnersData
    .map((winner, index) => getWinnerRowTemplate(winner, index))
    .join("");
  const maxPage =
    Math.ceil(state.winnersTotalCount / CONSTANTS.WINNERS_LIMIT) || 1;
  const sortIndicator = state.winnersSortOrder === "ASC" ? "◭" : "⧩";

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
}

export function setupWinnersInputListeners(onUpdate: () => void): void {
  const container = document.getElementById("view-container");
  if (!container) return;

  container.addEventListener("click", (e) => {
    if (!(e.target instanceof HTMLElement) || state.currentView !== "winners")
      return;

    const sortHeader = e.target.closest("#sort-wins-hdr, #sort-time-hdr");
    if (sortHeader) {
      const field = sortHeader.id === "sort-wins-hdr" ? "wins" : "time";
      handleWinnersSort(field, onUpdate);
      return;
    }

    if (e.target.id === "prev-winner-page-btn")
      handleWinnersPagination(-1, onUpdate);
    if (e.target.id === "next-winner-page-btn")
      handleWinnersPagination(1, onUpdate);
  });
}

function handleWinnersSort(
  sortByField: "wins" | "time",
  onUpdate: () => void,
): void {
  if (state.winnersSortBy === sortByField) {
    state.winnersSortOrder = state.winnersSortOrder === "ASC" ? "DESC" : "ASC";
  } else {
    state.winnersSortBy = sortByField;
    state.winnersSortOrder = "ASC";
  }
  onUpdate();
}

function handleWinnersPagination(
  direction: number,
  onUpdate: () => void,
): void {
  const targetPage = state.winnersPage + direction;
  const maxPage =
    Math.ceil(state.winnersTotalCount / CONSTANTS.WINNERS_LIMIT) || 1;
  if (targetPage < 1 || targetPage > maxPage) return;
  state.winnersPage = targetPage;
  onUpdate();
}
