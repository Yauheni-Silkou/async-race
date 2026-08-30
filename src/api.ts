import type {
  Car,
  CarsResponse,
  EngineResponse,
  DriveResponse,
  Winner,
  WinnersResponse,
  SortBy,
  SortOrder,
} from "./types";

const BASE_URL = "http://localhost:3000";
const HTTP_STATUS = { OK: 200, CREATED: 201, NOT_FOUND: 404 };

export const api = {
  async getCars(page: number, limit = 7): Promise<CarsResponse> {
    const response = await fetch(
      `${BASE_URL}/garage?_page=${page}&_limit=${limit}`,
    );
    const items: Car[] = await response.json();
    const count = Number(response.headers.get("X-Total-Count") || "0");
    return { items, count };
  },

  async getCar(id: number): Promise<Car> {
    const response = await fetch(`${BASE_URL}/garage/${id}`);
    const car: Car = await response.json();
    return car;
  },

  async createCar(car: Omit<Car, "id">): Promise<Car> {
    const response = await fetch(`${BASE_URL}/garage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(car),
    });
    const createdCar: Car = await response.json();
    return createdCar;
  },

  async deleteCar(id: number): Promise<void> {
    await fetch(`${BASE_URL}/garage/${id}`, { method: "DELETE" });
    await fetch(`${BASE_URL}/winners/${id}`, { method: "DELETE" }).catch(
      () => {},
    );
  },

  async updateCar(id: number, car: Omit<Car, "id">): Promise<Car> {
    const response = await fetch(`${BASE_URL}/garage/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(car),
    });
    const updatedCar: Car = await response.json();
    return updatedCar;
  },

  async startEngine(id: number): Promise<EngineResponse> {
    const response = await fetch(`${BASE_URL}/engine?id=${id}&status=started`, {
      method: "PATCH",
    });
    const data: EngineResponse = await response.json();
    return data;
  },

  async stopEngine(id: number): Promise<EngineResponse> {
    const response = await fetch(`${BASE_URL}/engine?id=${id}&status=stopped`, {
      method: "PATCH",
    });
    const data: EngineResponse = await response.json();
    return data;
  },

  async driveCar(id: number): Promise<DriveResponse> {
    try {
      const response = await fetch(`${BASE_URL}/engine?id=${id}&status=drive`, {
        method: "PATCH",
      });
      return { success: response.status === HTTP_STATUS.OK };
    } catch {
      return { success: false };
    }
  },

  async getWinners(
    page: number,
    limit = 10,
    sort: SortBy = "id",
    order: SortOrder = "ASC",
  ): Promise<WinnersResponse> {
    const url = `${BASE_URL}/winners?_page=${page}&_limit=${limit}&_sort=${sort}&_order=${order}`;
    const response = await fetch(url);
    const items: Winner[] = await response.json();
    const count = Number(response.headers.get("X-Total-Count") || "0");

    const hydratedItems = await Promise.all(
      items.map(async (winner) => {
        try {
          const car = await api.getCar(winner.id);
          return { ...winner, car };
        } catch {
          return winner;
        }
      }),
    );
    return { items: hydratedItems, count };
  },

  async saveWinner(id: number, time: number): Promise<void> {
    try {
      const response = await fetch(`${BASE_URL}/winners/${id}`);
      if (response.status === HTTP_STATUS.NOT_FOUND) {
        await fetch(`${BASE_URL}/winners`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, wins: 1, time }),
        });
        return;
      }
      const current: Winner = await response.json();
      await fetch(`${BASE_URL}/winners/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wins: current.wins + 1,
          time: time < current.time ? time : current.time,
        }),
      });
    } catch (error) {
      console.error(error);
    }
  },
};
