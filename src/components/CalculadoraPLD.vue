<template>
    <div class="containerCalculadora">
        <h5 class="titleCalculadora"> Calculadora PLD </h5>
        <h7>PLD Mensal (Valor Médio)</h7>
        <b-input-group>
            <template #prepend>
                <b-input-group-text>R$</b-input-group-text>
            </template>
            <b-form-input class="input-styled">
            </b-form-input>
        </b-input-group>

        <h7>Previsão PLD Diário</h7>
        <b-input-group>
            <template #prepend>
                <b-input-group-text>R$</b-input-group-text>
            </template>
            <b-form-input class="input-styled">
            </b-form-input>
        </b-input-group>

        <h5 class="titleCalculadora2"> Simulação </h5>
        <h7>Dias acima do piso</h7>
        <b-input-group>
            <template #prepend>
                <b-input-group-text>#</b-input-group-text>
            </template>
            <b-form-input class="input-styled">
            </b-form-input>
        </b-input-group>
        <h7>PLD Horário (Média Diária)</h7>
        <b-input-group>
            <template #prepend>
                <b-input-group-text>R$</b-input-group-text>
            </template>
            <b-form-input class="input-styled">
            </b-form-input>
        </b-input-group>
        <button class="btn"> Calcular </button>

   </div>
</template>


<script setup>
    import '@/css/CalculadoraPLD.css'


</script>

