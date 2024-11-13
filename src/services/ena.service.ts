import { MiddleService } from "@/services/middle.service";
import { Axios } from "axios";

const API_URL = "https://tradingenergiarz.com/middle/API"; // Substitua pela URL do seu backend

export class EnaService extends MiddleService {
  constructor(http: Axios) {
    super(http);
  }

  getEnaAcomph(
    dtInicial: string,
    dtFinal: string,
    granularidadeOption: "bacia" | "submercado"
  ) {
    return this.get(`${API_URL}/getEnaAcomph`, {
      params: {
        dtInicial: dtInicial,
        dtFinal: dtFinal,
        divisao: granularidadeOption,
        no_cache: "0",
      },
    })
      .then((response) => {
        console.log(response.data);
        return response.data;
      })
      .catch((error) => {
        console.error(error);
      });
  }

  getEna(
    rodadas: { [key: string]: string },
    dt_rodada: string,
    granularidade: "bacia" | "submercado",
    flagNoCache: string
  ) {
    return this.get(`${API_URL}/get/dados-rodadas-ena`, {
      params: {
        data: JSON.stringify({
          rodadas: rodadas,
          dt_rodada: dt_rodada,
          granularidade: granularidade,
          flagNoCache: flagNoCache,
        }),
      },
    })
      .then((response) => {
        console.log(response.data);
        return response.data;
      })
      .catch((error) => {
        console.error(error);
      });
  }
}
