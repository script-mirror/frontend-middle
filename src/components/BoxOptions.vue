    <template>
        <div class="boxOptions">
            <SelecaoAnalise v-model="selectedOptions" />
            <ParametrosData :selectedOptions="selectedOptions" :selectedParameters="selectedParameters" />
            <button class="btnPlotar" @click="emitFetchAcomphENA">Plotar</button>
        </div>
    </template>

    <script setup>
        import '@/css/BoxOptions.css';

        import SelecaoAnalise from '@/components/SelecaoAnalise.vue';
        import ParametrosData from '@/components/ParametrosData.vue';
        import { ref, defineEmits } from 'vue';

        const emit = defineEmits(['fetchAcomphENA']);

        const selectedOptions = ref(['Acomph'])
        const selectedParameters = ref({
            acomph: { 
                dtInicial: '',
                dtFinal: ''
            },
            ena: {
                dtsRodadas: []
            }
        })


        const emitFetchAcomphENA = () => {
            emit('fetchAcomphENA',selectedOptions.value, selectedParameters.value)
        }
    </script>


