<template>
    <div class="emptyBox">
        <slot></slot>
    </div>
</template>

<script setup>
   
</script>

<style>
    .emptyBox{
        display: flex;
        flex-direction: row;
        width: 35%;
        height: 10vh;
        justify-content: center;
        margin-right: 850px;
        gap: 20px;
        max-width: 500px;
        max-height: 80px;
    }
</style>


