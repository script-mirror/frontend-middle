<template>
    <div class="boxAnalise">
        <h4 class='title'>Selecione uma opção:</h4>
        <v-select
        class="multipleSelect"
        v-model="selectedOptions"   
        :items="options"
        multiple
        chips
        clearable
        ></v-select>
    </div>
</template>

<script setup>
    import '@/css/SelecaoAnalise.css'
    import { ref, defineProps, defineEmits, watch } from 'vue';

    const props = defineProps({
        modelValue: Array
    });

    const emit = defineEmits(['update:modelValue']);

    const options = ref(['Acomph', 'Previsões ENA']);

    const selectedOptions = ref(props.modelValue); 

    watch(selectedOptions, (newValue) => {
        emit('update:modelValue', newValue);   
    });

</script>
