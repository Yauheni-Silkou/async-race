import { state } from "./state";
import { startCarEngine, stopCarEngine } from "./animation";
import { api } from "./api";

let isRaceActive = false;
let racePageId = 0;

function showWinnerPopup(name: string, time: number): void {
  const popup = document.createElement("div");
  popup.className = "winner-banner-overlay";
  popup.style.cssText =
    "position: fixed; top: 20%; left: 50%; transform: translate(-50%, -50%); background: #222; color: #fff; padding: 20px; border: 2px solid #0d6efd; z-index: 1000; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.5); font-weight: bold; text-align: center;";
  popup.innerHTML = `<div>🎉 Winner: ${name}!</div><div style="font-size: 0.9em; color: #aaa; margin-top: 5px;">Time: ${time}s</div>`;

  document.body.appendChild(popup);
  setTimeout(() => popup.remove(), 4000);
}

export async function orchestratePageRace(): Promise<void> {
  if (isRaceActive) return;
  isRaceActive = true;

  racePageId = state.garagePage;
  let executionWinnerCrowned = false;
  const currentRaceCars = [...state.garageCars];

  currentRaceCars.forEach(async (car) => {
    const carGraphic = document.getElementById(`car-graphic-${car.id}`);
    if (!carGraphic) return;

    try {
      const durationMs = await startCarEngine(car.id, carGraphic);
      await new Promise<void>((resolve, reject) => {
        const checkInterval = setInterval(() => {
          if (state.garagePage !== racePageId || !isRaceActive) {
            clearInterval(checkInterval);
            reject();
          }
          if (!state.activeAnimations[car.id]) {
            clearInterval(checkInterval);
            reject();
          }
        }, 50);

        setTimeout(() => {
          clearInterval(checkInterval);
          resolve();
        }, durationMs);
      });

      if (state.garagePage === racePageId && isRaceActive) {
        const timeInSeconds = Number((durationMs / 1000).toFixed(2));

        if (!executionWinnerCrowned) {
          executionWinnerCrowned = true;
          showWinnerPopup(car.name, timeInSeconds);
          await api.saveWinner(car.id, timeInSeconds);
        }
      }
    } catch {}
  });
}

export async function orchestratePageReset(): Promise<void> {
  isRaceActive = false;
  racePageId = 0;

  const resetPromises = state.garageCars.map(async (car) => {
    const carGraphic = document.getElementById(`car-graphic-${car.id}`);
    if (carGraphic) {
      await stopCarEngine(car.id, carGraphic);
    }
  });

  await Promise.all(resetPromises);
}
