import axios from "axios";

const API_URL = "https://tradingenergiarz.com/middle/API"; // Substitua pela URL do seu backend

class AcomphService {
  getEnaAcomph(
    dtInicial: string,
    dtFinal: string,
    granularidadeOption: "bacia" | "submercado"
  ) {
    return axios
      .get(`${API_URL}/getEnaAcomph`, {
        headers: {
          cookie:
            "session=eyJfZnJlc2giOmZhbHNlLCJfdXNlcl9pZCI6IjIxIn0.ZzPQhw.Q9r4_MdFbLx2MxVw3O6dHV4D8Vw",
        },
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

  //esses são os parametros do controller.
  //    rodadas = eval(request.args['data'])
  //     dt_rodada = rodadas['dt_rodada']
  //     granularidade = rodadas['granularidade']
  //     modelos_list = list(rodadas['rodadas'].items())

  //esse é o get
  //GET https://tradingenergiarz.com/middle/API/get/dados-rodadas-ena?data={"rodadas":{"23855":"GFS.PRE00"},"dt_rodada":"2024-11-11","granularidade":"submercado"}

  getEna(
    rodadas: { [key: string]: string },
    dt_rodada: string,
    granularidade: "bacia" | "submercado",
    flagNoCache: string
  ) {
    return axios
      .get(`${API_URL}/get/dados-rodadas-ena`, {
        headers: {
          cookie:
            "session=eyJfZnJlc2giOmZhbHNlLCJfdXNlcl9pZCI6IjIxIn0.ZzPQhw.Q9r4_MdFbLx2MxVw3O6dHV4D8Vw",
        },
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

  getDadosRodadasChuva(
    rodadas: { [key: string]: string },
    dt_rodada: string,
    granularidade: "bacia" | "submercado" | "subbacia", //todo: validar se "bacia" é campo valido para essa api
    modelo: string,
    flagNoCache: string
  ) {
    return axios
      .get(`${API_URL}/get/dados-rodadas-chuva`, {
        headers: {
          cookie:
            "session=eyJfZnJlc2giOmZhbHNlLCJfdXNlcl9pZCI6IjIxIn0.ZzPQhw.Q9r4_MdFbLx2MxVw3O6dHV4D8Vw",
        },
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

  getMlt() {
    return axios
      .get(`${API_URL}/getmlt`, {
        headers: {
          Cookie:
            "session=eyJfZnJlc2giOmZhbHNlLCJfdXNlcl9pZCI6IjIxIn0.ZzPQhw.Q9r4_MdFbLx2MxVw3O6dHV4D8Vw",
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

  getAllRevs() {
    return axios
      .get(`${API_URL}/getallrevs`, {
        headers: {
          Cookie:
            "session=eyJfZnJlc2giOmZhbHNlLCJfdXNlcl9pZCI6IjIxIn0.ZzPQhw.Q9r4_MdFbLx2MxVw3O6dHV4D8Vw",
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

export default new AcomphService();
