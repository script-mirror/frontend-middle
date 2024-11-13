import { MiddleService } from "@/services/middle.service";
import { Axios } from "axios";

const API_URL = "https://tradingenergiarz.com/middle/API"; // Substitua pela URL do seu backend

export class AcomphService extends MiddleService {
  constructor(http: Axios) {
    super(http);
  }

  getAllRevs() {
    return this.get(`${API_URL}/getallrevs`, {})
      .then((response) => {
        console.log(response.data);
        return response.data;
      })
      .catch((error) => {
        console.error(error);
      });
  }

  getMlt() {
    return this.get(`${API_URL}/getmlt`, {})
      .then((response) => {
        console.log(response.data);
        return response.data;
      })
      .catch((error) => {
        console.error(error);
      });
  }
}
