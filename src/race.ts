import { state } from "./state";
import { startCarEngine, stopCarEngine } from "./animation";
import { api } from "./api";

let isRaceActive = false;

export async function orchestratePageRace(): Promise<void> {
  if (isRaceActive) return;
  isRaceActive = true;

  const racePromises = state.garageCars.map(async (car) => {
    const carGraphic = document.getElementById(`car-graphic-${car.id}`);
    if (!carGraphic) return;

    const startTime = performance.now();
    await startCarEngine(car.id, carGraphic);

    if (state.activeAnimations[car.id]) {
      const endTime = performance.now();
      const finalTimeSeconds = Number(
        ((endTime - startTime) / 1000).toFixed(2),
      );
      return { id: car.id, name: car.name, time: finalTimeSeconds };
    }
  });

  const results = await Promise.all(racePromises);
  const validFinishers = results.filter(
    (res): res is { id: number; name: string; time: number } => !!res,
  );

  if (validFinishers.length > 0) {
    validFinishers.sort((a, b) => a.time - b.time);
    const winner = validFinishers[0];
    if (winner) {
      alert(`🎉 Winner: ${winner.name} finished in ${winner.time}s!`);
      await api.saveWinner(winner.id, winner.time);
    }
  }
}

export async function orchestratePageReset(): Promise<void> {
  isRaceActive = false;

  const resetPromises = state.garageCars.map(async (car) => {
    const carGraphic = document.getElementById(`car-graphic-${car.id}`);
    if (carGraphic) {
      await stopCarEngine(car.id, carGraphic);
    }
  });

  await Promise.all(resetPromises);
}
