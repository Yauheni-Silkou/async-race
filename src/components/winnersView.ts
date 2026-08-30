import { state, CONSTANTS } from "../state";
import type { Car, Winner } from "../types";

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
          <svg viewBox="0 0 100 50"><path d="M10,30 L20,10 L70,10 L85,30 L95,35 L95,45 L5,45 Z" /></svg>
        </div>
      </td>
      <td><strong>${carName}</strong></td>
      <td>${winner.wins}</td>
      <td><span class="badge time-badge">${winner.time}s</span></td>
    </tr>
  `;
}

export function setupWinnersInputListeners(onUpdate: () => void): void {
  document
    .getElementById("sort-wins-hdr")
    ?.addEventListener("click", () => handleWinnersSort("wins", onUpdate));
  document
    .getElementById("sort-time-hdr")
    ?.addEventListener("click", () => handleWinnersSort("time", onUpdate));
  document
    .getElementById("prev-winner-page-btn")
    ?.addEventListener("click", () => handleWinnersPagination(-1, onUpdate));
  document
    .getElementById("next-winner-page-btn")
    ?.addEventListener("click", () => handleWinnersPagination(1, onUpdate));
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
