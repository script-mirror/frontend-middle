<script setup lang="ts">
import { inject, onMounted, reactive, ref } from "vue";
import { VSelect, VBtn } from "vuetify/components";
import GraficosLinha from "@/components/GraficosLinha.vue";
import { AcomphService } from "@/services/acomph.service";

const acomphService = inject<AcomphService>("acomphService");

type EnaModel = {
  dataProcessamento: string;
};

type PrevisaoENA = {
  dataProcessamento: string;
  modelosSelecionados: string[];
};

onMounted(async () => {
  if (acomphService && typeof acomphService.getMlt === "function") {
    const data = await acomphService.getMlt();
    console.log(data);
  }
});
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

const tiposEstudo = [""];

const datasetENA = ref([]);
const bacia = ref([]);
const submercado = ref("");
const granularidadeOption = ref("");
const dataInicial = ref("");
const dataFinal = ref("");

const enaModels = ref<EnaModel[]>([]);
const adicionarEna = () => {
  const enaEmpty = {
    dataProcessamento: "",
  };
  enaModels.value.push(enaEmpty); // Usamos .value para acessar e modificar o array
};
</script>
<template>
  <div class="ena-previsoes">
    <h1>Previsões ENA</h1>

    <div
      class="shadow p-3 mb-5 bg-white rounded"
      style="background-color: gray"
    >
      <h2>Filtros basicos</h2>
      <label for="datepicker-inicio">Selecione a data inicial:</label>
      <input
        v-model="dataInicial"
        type="date"
        class="dataInicial"
        placeholder="Selecione a data inicial"
      />
      <br />

      <label for="datepicker-final">Selecione a data final:</label>
      <input
        v-model="dataFinal"
        type="date"
        class="dataFinal"
        placeholder="Selecione a data final"
      />
      <br />
      <label for="granularidade-select">Selecione um Agrupamento:</label>
      <v-select
        :items="['Bacia', 'Submercado']"
        variant="outlined"
        placeholder="Selecione um filtro"
        class="selectFiltro"
        v-model="granularidadeOption"
        density="compact"
      ></v-select>

      <div class="" v-if="granularidadeOption === 'Bacia'">
        <label for="bacia-select">Selecione as bacias:</label>
        <v-select
          :items="baciasOptions"
          variant="outlined"
          placeholder="Selecione uma bacia"
          class="selectFiltro"
          v-model="bacia"
          density="compact"
        ></v-select>
      </div>

      <div class="" v-if="granularidadeOption === 'Submercado'">
        <label for="granularidade-select">Selecione um submercado:</label>
        <v-select
          :items="['N', 'NE', 'SE', 'S']"
          variant="outlined"
          placeholder="Selecione um submercado"
          class="selectFiltro"
          v-model="submercado"
          density="compact"
        ></v-select>
      </div>
    </div>

    <h2>ENA</h2>
    <div
      class="shadow p-3 mb-5 bg-white rounded"
      style="background-color: gray"
      v-for="(enaModel, index) in enaModels"
    >
      <label for="datepicker-ena-inicial-{{ index }}"
        >Selecione a data processamento ENA {{ index + 1 }}:</label
      ><br />
      <input
        v-model="enaModel.dataProcessamento"
        type="date"
        class="dataProcessamento"
        placeholder="Selecione a data de Procesamento"
        id="datepicker-ena-processamento-{{ index }}"
      />
    </div>
    <v-btn v-on:click="adicionarEna">Adicionar ENA</v-btn>

    <GraficosLinha
      :datasetENA="datasetENA"
      :submercado="submercado"
      :bacia="bacia"
      :granularidade="granularidadeOption"
    ></GraficosLinha>
  </div>
</template>

<style scoped lang="scss"></style>
