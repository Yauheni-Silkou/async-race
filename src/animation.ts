import { api } from "./api";
import { state } from "./state";

interface AnimationConfig {
  timestamp: number;
  duration: number;
  carElement: HTMLElement;
  id: number;
}

function setButtonStates(id: number, isDriving: boolean): void {
  const startBtn = document.getElementById(
    `start-engine-${id}`,
  ) as HTMLButtonElement | null;
  const stopBtn = document.getElementById(
    `stop-engine-${id}`,
  ) as HTMLButtonElement | null;

  if (startBtn && stopBtn) {
    startBtn.disabled = isDriving;
    stopBtn.disabled = !isDriving;
  }
}

function runAnimationFrame(config: AnimationConfig): void {
  const currentAnimationFrameId = state.activeAnimations[config.id];
  if (!currentAnimationFrameId) return;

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
  }
}

export async function startCarEngine(
  id: number,
  carElement: HTMLElement,
): Promise<void> {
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

    const driveStatus = await api.driveCar(id);
    if (!driveStatus.success && state.activeAnimations[id]) {
      cancelAnimationFrame(state.activeAnimations[id]);
      delete state.activeAnimations[id];
    }
  } catch {
    setButtonStates(id, false);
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
