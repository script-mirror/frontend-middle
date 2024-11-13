<template>
  <NavBar></NavBar>
  <PageBlankContent>
    <BoxOptions @fetchAcomphENA="fetchAcomphENA"></BoxOptions>
    <EmptyBox v-if="apareceFiltros">
      <v-select
        :items="['Bacia', 'Submercado']"
        variant="outlined"
        placeholder="Selecione um filtro"
        class="selectFiltro"
        v-model="granularidadeOption"
        density="compact"
      ></v-select>

      <BtnGroup
        v-if="granularidadeOption === 'Submercado'"
        v-model:submercado.sync="submercado"
      ></BtnGroup>

      <v-select
        v-if="granularidadeOption === 'Bacia'"
        :items="baciasOptions"
        variant="outlined"
        placeholder="Selecione uma bacia"
        class="selectFiltro"
        v-model="bacia"
        density="compact"
      ></v-select>
    </EmptyBox>
    <GraficosLinha
      :datasetENA="datasetENA"
      :submercado="submercado"
      :bacia="bacia"
      :granularidade="granularidadeOption"
    ></GraficosLinha>
  </PageBlankContent>
</template>

<script setup>
import { ref } from "vue";
import NavBar from "@/components/NavBar.vue";
import BoxOptions from "@/components/BoxOptions.vue";
import PageBlankContent from "@/components/PageBlankContent.vue";
import EmptyBox from "@/components/EmptyBox.vue";
import GraficosLinha from "@/components/GraficosLinha.vue";
import BtnGroup from "@/components/BtnGroup.vue";
import "@/css/AnaliseENA.css";

import axios from "axios";

// V-models:
const datasetENA = ref([]);
const bacia = ref("Amazônica");
const submercado = ref("N");
const granularidadeOption = ref("Submercado");
const baciasOptions = [
  "Amazônica",
  "Tocantins-Araguaia",
  "Rio São Francisco",
  "Paraná",
  "Parnaíba",
  "Uruguai",
  "Atlântico Nordeste Ocidental",
  "Atlântico Nordeste Oriental",
  "Atlântico Leste",
  "Atlântico Sudeste",
  "Atlântico Sul",
];

const apareceFiltros = ref(false);

const fetchAcomphENA = async (options, parameters) => {
  const selectedOptions = options;
  const dtInicial = parameters.acomph.dtInicial;
  const dtFinal = parameters.acomph.dtFinal;
  const dtsRodadas = parameters.ena.dtRodada;

  apareceFiltros.value = true;

  if (selectedOptions.length === 0) {
    alert("Selecione uma opção de análise.");
  } else {
    if (
      (selectedOptions.includes("Acomph") &&
        selectedOptions.includes("Previsões ENA") &&
        (!dtInicial || !dtFinal || !dtsRodadas)) ||
      (selectedOptions.includes("Acomph") && (!dtInicial || !dtFinal)) ||
      (selectedOptions.includes("Previsões ENA") && !dtsRodadas)
    ) {
      alert("Preencha todos os campos!");
    } else {
      const fetchAcomph = (dtInicial, dtFinal, granularidadeOption) => {
        axios
          .get(`${endPoints_ons.Acomph.acomph}`, {
            params: {
              dtInicial: dtInicial,
              dtFinal: dtFinal,
              granularidade: granularidadeOption.value.toLowerCase(),
              no_cache: "0",
            },
          })
          .then((response) => {
            var res = response.data;
            console.log(`Resposta da requisição (Acomph):`, res);
            datasetENA.value = res;
          })
          .catch((error) => {
            console.error(error);
          });
      };
    }
  }
};
</script>

<style scoped>
.selectFiltro {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
