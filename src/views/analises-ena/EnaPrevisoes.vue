<script setup lang="ts">
import { inject, onMounted, ref } from "vue";
import { VSelect } from "vuetify/components";
import GraficosLinha from "@/components/GraficosLinha.vue";
import { AcomphService } from "@/services/acomph.service";

const acomphService = inject<AcomphService>("acomphService");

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

const datasetENA = ref([]);
const bacia = ref([]);
const submercado = ref("");
const granularidadeOption = ref("");
</script>
<template>
  <div class="ena-previsoes">
    <h1>Previsões ENA</h1>

    <label for="granularidade-select">Selecione um filtro:</label>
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
        multiple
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

    <GraficosLinha
      :datasetENA="datasetENA"
      :submercado="submercado"
      :bacia="bacia"
      :granularidade="granularidadeOption"
    ></GraficosLinha>
  </div>
</template>

<style scoped lang="scss"></style>
