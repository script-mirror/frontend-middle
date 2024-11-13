<template>
  <nav class="navbar bg-wx-original-medio navbar-expand-sm navbar-dark bg-dark">
    <div class="container">
      <div class="d-flex flex-nowrap w-100">
        <a class="navbar-brand w-100" href="/middle">
          <img
            :src="state.logoImg"
            class="d-inline-block"
            width="100"
            height="75"
            alt=""
          />
        </a>
        <button
          class="navbar-toggler"
          type="button"
          data-toggle="collapse"
          data-target="#navbarResponsive"
          aria-controls="navbarResponsive"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
      </div>
      <div class="collapse navbar-collapse" id="navbarResponsive">
        <ul class="navbar-nav ml-auto">
          <li class="nav-item">
            <a class="nav-link" href="/middle">Home</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="/middle/logout">Logout</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="/middle/menuConfiguration">
              <!--              <img src="../static/images/icon-engine.svg" width="35" height="20" alt="">-->
            </a>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { reactive } from "vue";
import logo from "../assets/raizenPower_logo.png";
import "@/css/NavBar.css";

const state = reactive({
  logoImg: logo,
});
</script>
