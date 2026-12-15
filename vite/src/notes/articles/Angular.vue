<script setup>
import Command from '../Command.vue'
import { asset } from '../assets'
</script>

<template>
  <h2>安装与升级</h2>
  <p>先<RouterLink to="/cmd">安装 Node.js</RouterLink>，再参考 <a href="https://angular.dev/installation">Angular 官方指南</a>。</p>
  <Command title="安装 Angular CLI" code="npm install -g @angular/cli" />
  <Command title="升级前卸载旧版" code="npm uninstall -g @angular/cli" />
  <Command title="清除缓存后重新安装" :code="'npm cache clean -f\nnpm install -g @angular/cli'" />
  <p>旧版 Windows 的全局模块目录通常为 <code>C:\Users\xxxxx\AppData\Roaming\npm</code>。</p>
  <Command title="快速清除依赖文件夹" :code="'npm install -g rimraf\nrimraf node_modules'" />
  <h2>创建项目</h2>
  <Command title="查看脚手架版本" code="ng -v" :image="asset('angular/ng-v.png')" />
  <Command title="新建项目" code="ng new 项目名" :image="asset('angular/ngnew.png')" />
  <Command title="安装依赖" code="npm i" />
  <p>原笔记中用于 Windows 7 构建的 <a :href="asset('angular/python-2.7.3.msi')" download="python-2.7.3.msi">Python 2.7.3</a> 已停止维护，仅供旧环境参考。</p>
  <Command title="启动项目" code="ng serve --open" />
  <Command title="生成组件" code="ng generate component 组件名" />
  <Command title="创建服务" code="ng generate service 服务名" />
  <Command title="上线前打包" code="ng build --prod" />
  <Command title="ng-mc 依赖（原版本 ^7.2.2）" code="npm i --save-dev @angular-devkit/core" />
  <h2>功能与组件集成</h2>
  <p><a :href="asset('angular/angular.pdf')">查看 PDF</a> · <a :href="asset('angular/angular.pptx')" download="angular.pptx">下载 PPTX</a></p>
  <object :data="asset('angular/angular.pdf')" type="application/pdf" aria-label="Angular 集成指南"></object>
</template>
