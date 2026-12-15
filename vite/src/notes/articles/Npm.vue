<script setup>
import Command from '../Command.vue'
</script>

<template>
  <h2>Angular 2 / 4 / 6</h2>
  <p>先安装 <RouterLink to="/cmd">Node.js</RouterLink> 和 <a href="https://git-scm.com/">Git</a>，再用 npm 安装 Angular CLI。</p>
  <Command title="安装 Angular CLI" code="npm install -g @angular/cli" />
  <p><RouterLink to="/cmd?topic=angular">Angular 常用命令</RouterLink> · <a href="https://angular.dev/installation">官方指南</a></p>
</template>
