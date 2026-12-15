<script setup>
import Command from '../Command.vue'
const syntax = `<div :class="{ red: isRed }"></div>
<div :class="[classA, classB]"></div>
<div :class="[classA, { classB: isB, classC: isC }]"></div>`
</script>

<template>
  <h2>Node.js 和 Vue CLI</h2>
  <p>从<RouterLink to="/cmd">官网安装 Node.js</RouterLink>，打开终端检查 npm 版本。</p>
  <Command code="npm -v" />
  <Command title="安装 cnpm" code="npm install -g cnpm --registry=https://registry.npmmirror.com" />
  <Command title="全局安装旧版脚手架并查看版本" :code="'cnpm install -g vue-cli\nvue -V'" />
  <Command title="使用 npm 安装或卸载" :code="'npm install vue-cli -g\nnpm uninstall vue-cli -g'" />
  <Command title="使用 webpack 模板创建项目" code="vue init webpack my-project" />
  <p>按提示填写项目名、描述和作者，选择是否使用 ESLint、单元测试和端到端测试。</p>
  <p>进入项目后安装依赖。dependencies 为项目依赖，devDependencies 为开发依赖。</p>
  <Command :code="'cd my-project\ncnpm install\nnpm run dev'" />
  <h2>Vue 基础</h2>
  <p>Vue 实例通过 data 提供数据，在 methods 中定义方法，用 watch 监听属性变化。</p>
  <ul v-pre>
    <li>渲染数据使用 v-text、v-html 或 {{ 表达式 }}</li>
    <li>控制显示使用 v-if 或 v-show</li>
    <li>循环渲染使用 v-for</li>
    <li>事件绑定可写作 v-on:click="doFn" 或 @click="doFn"</li>
    <li>属性绑定使用 v-bind，简写为冒号</li>
  </ul>
  <Command title="用对象和数组绑定 class" :code="syntax" />
</template>
