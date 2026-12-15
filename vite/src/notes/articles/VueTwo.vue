<script setup>
import Command from '../Command.vue'
const imports = `import BootstrapVue from 'bootstrap-vue'
import 'bootstrap/dist/css/bootstrap.css'
import 'bootstrap-vue/dist/bootstrap-vue.css'
Vue.use(BootstrapVue)`
const packages = `"bootstrap": "^4.0.0-beta.2",
"bootstrap-vue": "^1.2.0",
"popper.js": "^1.12.9"`
</script>

<template>
  <p><a href="https://cn.vuejs.org/">Vue 官网</a> · <a href="https://github.com/vuejs/vue-cli/tree/v2">Vue CLI 2.x</a> · <RouterLink to="/cmd?topic=vue3">查看 3.x 笔记</RouterLink></p>
  <h2>安装与卸载</h2>
  <p>先<RouterLink to="/cmd">安装 Node.js</RouterLink>。升级脚手架时可先卸载旧版，再检查 Windows 的 <code>C:\Users\xxxxx\AppData\Roaming\npm</code> 目录是否存在残留文件。</p>
  <Command title="全局安装" code="cnpm install vue-cli -g" />
  <Command title="全局卸载" code="npm uninstall vue-cli -g" />
  <Command title="查看版本（大写 V）" code="vue -V" />
  <h2>创建与启动</h2>
  <Command title="新建项目" code="vue init webpack projectName" />
  <Command title="安装依赖" code="cnpm i" />
  <Command title="启动开发服务" code="npm run dev" />
  <Command title="打包" code="npm run build" />
  <h2>集成 Bootstrap</h2>
  <p>可在 index.html 引入 CSS 和 JS，也可以安装 <a href="https://bootstrap-vue.org/">BootstrapVue</a>。</p>
  <Command code="cnpm i bootstrap-vue" />
  <Command title="在 main.js 里注册" :code="imports" />
  <Command title="添加按钮测试" code="&lt;b-button&gt;按钮&lt;/b-button&gt;" />
  <Command title="将依赖写入 package.json 的 dependencies" :code="packages" />
  <Command title="通过示例模板查看配套依赖版本" code="vue init bootstrap-vue/webpack-simple my-project" />
</template>
