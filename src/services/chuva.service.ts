import { MiddleService } from "@/services/middle.service";
import { Axios } from "axios";

const API_URL = "https://tradingenergiarz.com/middle/API"; // Substitua pela URL do seu backend

export class ChuvaService extends MiddleService {
  constructor(http: Axios) {
    super(http);
  }

  getDadosRodadasChuva(
    rodadas: { [key: string]: string },
    dt_rodada: string,
    granularidade: "bacia" | "submercado" | "subbacia", //todo: validar se "bacia" é campo valido para essa api
    modelo: string,
    flagNoCache: string
  ) {
    return this.get(`${API_URL}/get/dados-rodadas-chuva`, {
      params: {
        data: JSON.stringify({
          rodadas: rodadas,
          dt_rodada: dt_rodada,
          granularidade: granularidade,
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

  getChuvaObservada(
    data_inicial: string,
    data_final: string,
    granularidade: "bacia" | "submercado" | "subbacia",
    rangeDias: number
  ) {
    return this.get(`${API_URL}/getchuvaObservada`, {
      params: {
        data_inicial: data_inicial,
        data_final: data_final,
        granularidade: granularidade,
        rangeDias: rangeDias,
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
