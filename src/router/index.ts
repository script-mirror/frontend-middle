import { createRouter, createWebHistory, RouteRecordRaw } from "vue-router";
import EnaPrevisoes from "@/views/analises-ena/EnaPrevisoes.vue";
import AnaliseENA from "@/views/analises-ena/AnaliseENA.vue";

const routes: Array<RouteRecordRaw> = [
  {
    path: "/enaPrevisoes",
    name: "enaPrevisoes",
    component: EnaPrevisoes,
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

export default router;
