<template>
    <div class="boxParametros">
        <h4 class="title">Indique os parâmetros:</h4>
        <div class="parametersAcomph" v-if="isAcomph">
            <div class="parametro">
                <h6>Data Inicial</h6>
                <input type="date" id="dtInicial" v-model="parameters.acomph.dtInicial">    
            </div>
            <div class="parametro">
                <h6>Data Final</h6>
                <input type="date" id="dtFinal" v-model="parameters.acomph.dtFinal">    
            </div>
        </div>
        <div class="parametersENA" v-if="isENA">
            <div class="parametro">
                <h6>Datas dos Modelos</h6>
                <VueDatePicker v-model='parameters.ena.dtsRodadas' multi-dates :format="dateFormat" class="parameterDataModelo"></VueDatePicker>
            </div>
        </div>
    </div>
</template>



<script setup>
    import '@/css/ParametrosData.css';
    import { defineProps, computed, defineEmits, watch, reactive} from 'vue';
    import VueDatePicker from '@vuepic/vue-datepicker';
    import '@vuepic/vue-datepicker/dist/main.css'
    import '@/css/VueDatePicker.css'

    const props = defineProps({
        selectedOptions: {
            type: Array,
            required: true
        },
        selectedParameters: {
            type: Object,
            required: true
        }
    });

    const parameters = reactive(props.selectedParameters)

    const isAcomph = computed(() => props.selectedOptions.includes('Acomph'));
    const isENA = computed(() => props.selectedOptions.includes('Previsões ENA'));

    const dateFormat = 'dd/MM/yyyy'

    const emit = defineEmits(['update:modelValue'])

    
    watch(() => props.selectedParameters, (newParams) => {
        emit('update:modelValue', newParams);
    }, { deep: true });
</script>


