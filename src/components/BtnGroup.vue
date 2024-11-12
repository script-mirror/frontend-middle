<template>
    <v-card flat class="py-12">
      <v-card-text>
        <v-row align="center" justify="center">
          <v-btn-toggle v-model="localSubmercado" mandatory>
            <v-btn value="N">
              <h6>N</h6>
            </v-btn>
            <v-btn value="NE">
              <h6>NE</h6>
            </v-btn>
            <v-btn value="S">
              <h6>S</h6>
            </v-btn>
            <v-btn value="SE">
              <h6>SE</h6>
            </v-btn>
          </v-btn-toggle>
        </v-row>
      </v-card-text>
    </v-card>
</template>

<script>
  export default {
    props:{
        submercado:{
            type: String
        }
    },
    data() {
        return {
            localSubmercado: this.submercado
        };
    },
    watch: {
        submercado(newVal) {
            this.localSubmercado = newVal;
        },
        localSubmercado(newVal) {
            this.$emit('update:submercado', newVal);
        }
    }
};
</script>
  
<style>
  .v-card-text {
    background-color: #d3d3d39d;
    border: solid 2px #78277776;
    border-radius: 10px;
    position: relative;
    bottom: 40px;
  }
</style>
  