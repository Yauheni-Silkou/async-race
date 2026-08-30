export interface Car {
  name: string;
  color: string;
  id: number;
}

export interface CarsResponse {
  items: Car[];
  count: number;
}

export interface EngineResponse {
  velocity: number;
  distance: number;
}

export interface DriveResponse {
  success: boolean;
}

export interface Winner {
  id: number;
  wins: number;
  time: number;
}

export interface WinnersResponse {
  items: (Winner & { car?: Car })[];
  count: number;
}

export type SortBy = "id" | "wins" | "time";
export type SortOrder = "ASC" | "DESC";
