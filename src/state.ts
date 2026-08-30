import type { Car, SortBy, SortOrder, WinnersResponse } from "./types";

interface AppState {
  currentView: "garage" | "winners";
  garagePage: number;
  garageTotalCount: number;
  garageCars: Car[];

  createName: string;
  createColor: string;
  updateName: string;
  updateColor: string;
  selectedCarId: number | null;

  winnersPage: number;
  winnersTotalCount: number;
  winnersSortBy: SortBy;
  winnersSortOrder: SortOrder;
  winnersData: WinnersResponse["items"];

  activeAnimations: Record<number, number>;
}

export const state: AppState = {
  currentView: "garage",
  garagePage: 1,
  garageTotalCount: 0,
  garageCars: [],

  createName: "",
  createColor: "#ffffff",
  updateName: "",
  updateColor: "#ffffff",
  selectedCarId: null,

  winnersPage: 1,
  winnersTotalCount: 0,
  winnersSortBy: "id",
  winnersSortOrder: "ASC",
  winnersData: [],

  activeAnimations: {},
};

export const CONSTANTS = {
  GARAGE_LIMIT: 7,
  WINNERS_LIMIT: 10,
  RANDOM_CARS_COUNT: 100,
};
