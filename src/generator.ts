import type { Car } from "./types";

const BRANDS = [
  "Tesla",
  "Ford",
  "BMW",
  "Audi",
  "Mercedes",
  "Toyota",
  "Nissan",
  "Porsche",
  "Chevrolet",
  "Hyundai",
  "Peugeot",
  "Citroën",
];

const MODELS = [
  "Model S",
  "Mustang",
  "X5",
  "A6",
  "C-Class",
  "Camry",
  "GT-R",
  "911 Carrera",
  "Camaro",
  "Ioniq 5",
  "208",
  "C4",
];

const HEX_BASE = 16;
const COLOR_PAD = 6;
const PACK_SIZE = 100;

function getRandomElement(arr: string[]): string {
  const randomIndex = Math.floor(Math.random() * arr.length);
  return arr[randomIndex] || "";
}

export function generateRandomColor(): string {
  const randomHex = Math.floor(Math.random() * 16777215).toString(HEX_BASE);
  return `#${randomHex.padStart(COLOR_PAD, "0")}`;
}

export function generateRandomCarName(): string {
  const brand = getRandomElement(BRANDS);
  const model = getRandomElement(MODELS);
  return `${brand} ${model}`.trim();
}

export function createRandomCarsPack(): Omit<Car, "id">[] {
  const pack: Omit<Car, "id">[] = [];

  for (let i = 0; i < PACK_SIZE; i += 1) {
    pack.push({
      name: generateRandomCarName(),
      color: generateRandomColor(),
    });
  }

  return pack;
}
