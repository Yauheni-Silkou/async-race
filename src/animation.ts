import { api } from "./api";
import { state } from "./state";

interface AnimationConfig {
  timestamp: number;
  duration: number;
  carElement: HTMLElement;
  id: number;
}

function setButtonStates(id: number, isDriving: boolean): void {
  const startBtn = document.getElementById(`start-engine-${id}`);
  const stopBtn = document.getElementById(`stop-engine-${id}`);
  if (
    startBtn instanceof HTMLButtonElement &&
    stopBtn instanceof HTMLButtonElement
  ) {
    startBtn.disabled = isDriving;
    stopBtn.disabled = !isDriving;
  }
}

function runAnimationFrame(config: AnimationConfig): void {
  if (!state.activeAnimations[config.id]) return;

  const now = performance.now();
  const elapsed = now - config.timestamp;
  const runtime = Math.min(elapsed, config.duration);

  const fraction = runtime / config.duration;
  const maxTravelDistancePercentage = 80;
  const translationDistance = fraction * maxTravelDistancePercentage;

  config.carElement.style.transform = `translateX(${translationDistance}vw)`;

  if (elapsed < config.duration) {
    state.activeAnimations[config.id] = requestAnimationFrame(() =>
      runAnimationFrame(config),
    );
  } else {
    delete state.activeAnimations[config.id];
  }
}

export async function startCarEngine(
  id: number,
  carElement: HTMLElement,
): Promise<number> {
  setButtonStates(id, true);
  try {
    const { velocity, distance } = await api.startEngine(id);
    const duration = distance / velocity;

    state.activeAnimations[id] = requestAnimationFrame(() => {
      runAnimationFrame({
        timestamp: performance.now(),
        duration,
        carElement,
        id,
      });
    });

    api.driveCar(id).then((driveStatus) => {
      if (!driveStatus.success && state.activeAnimations[id]) {
        cancelAnimationFrame(state.activeAnimations[id]);
        delete state.activeAnimations[id];
      }
    });

    return duration;
  } catch (error) {
    setButtonStates(id, false);
    throw error;
  }
}

export async function stopCarEngine(
  id: number,
  carElement: HTMLElement,
): Promise<void> {
  const activeFrameId = state.activeAnimations[id];
  if (activeFrameId) {
    cancelAnimationFrame(activeFrameId);
    delete state.activeAnimations[id];
  }
  setButtonStates(id, false);
  try {
    await api.stopEngine(id);
    carElement.style.transform = "translateX(0)";
  } catch (error) {
    console.error(error);
  }
}
