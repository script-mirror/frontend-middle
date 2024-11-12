<template>
    <div v-if="datasetENA.length > 0">
        <div class="selector">
            <select v-model="submercadoSelecionado" @change="atualizarGrafico">
                <option v-for="submercado in submercadosUnicos" :key="submercado" :value="submercado">
                    {{ submercado }}
                </option>
            </select>
        </div>
        
        <div class="chart-container" v-if="series.length > 0">
            <apexchart
                type="line"
                height="450"
                width="1400"
                :options="chartOptions"
                :series="series"
            ></apexchart>
        </div>
    </div>
</template>

<script>
import VueApexCharts from "vue3-apexcharts";

export default {
    components: {
        apexchart: VueApexCharts,
    },

    props: {
        datasetENA: {
            type: Array,
            required: true,
        },
    },
    
    data() {
        return {
            submercadoSelecionado: "", 
            series: [], 
            chartOptions: {}, 
            submercadosUnicos: [], 
        };
    },

    methods: {
        atualizarSubmercadosUnicos() {
            // Extrai uma lista única de submercados
            this.submercadosUnicos = [...new Set(this.datasetENA.map(item => item.submercado))];
            if (this.submercadosUnicos.length > 0) {
                this.submercadoSelecionado = this.submercadosUnicos[0];
                this.atualizarGrafico();
            }
        },

        atualizarGrafico() {
            const dadosFiltrados = this.datasetENA.filter(item => item.submercado === this.submercadoSelecionado);
            
            const ENAData = dadosFiltrados.map(item => item.vl_vazao.toFixed(2));
            const datas = dadosFiltrados.map(item => item.dt_referente.slice(0, 10));

            this.series = [{
                name: 'Acomph',
                data: ENAData,
            }];

            this.chartOptions = {
                chart: {
                    height: 350,
                    type: 'line',
                    zoom: { enabled: false },
                    toolbar: { show: true },
                    events: {
                        mouseMove: function(event, chartContext) {
                            chartContext.el.style.cursor = 'pointer';
                        },
                    },
                },
                dataLabels: { enabled: false },
                stroke: {
                    width: [5],
                    dropShadow: {
                        enabled: true,
                        bottom: 3,
                        left: 2,
                        blur: 4,
                        opacity: 1,
                    },
                },
                xaxis: {
                    categories: datas,
                    title: { text: 'Data' },
                    labels: {
                        formatter: (val) => {
                            const date = new Date(val);
                            const options = { month: 'short', year: 'numeric' };
                            return date.getDate() === 1 ? date.toLocaleDateString(undefined, options) : "";
                        }
                    },
                },
                yaxis: { title: { text: 'ENA (MHz/h)' } },
                tooltip: {
                    y: { formatter: (val) => `${val} m³/s` },
                },
                grid: { borderColor: '#f1f1f1' },
                markers: {
                    hover: { size: 6 },
                },
            };
        },
    },

    mounted() {
        this.$nextTick(() => {
            if (this.datasetENA && this.datasetENA.length) {
                this.atualizarSubmercadosUnicos();
            }
        });
    },

    watch: {
        datasetENA: {
            immediate: true,
            deep: true, 
            handler(novoValor) {
                if (novoValor && novoValor.length) {
                    this.atualizarSubmercadosUnicos();
                } else {
                    console.warn('Dataset vazio ou indefinido.');
                }
            }
        }
    }
};
</script>

<style scoped>
.chart-container {
    width: 100%;
    height: 450px;
    margin-bottom: 80px;
    position: relative;
    bottom: 70px;
}

.selector {
    margin-bottom: 20px;
}
</style>
