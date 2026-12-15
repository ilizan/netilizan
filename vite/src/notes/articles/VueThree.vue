<script setup>
import Command from '../Command.vue'
const config = `module.exports = {
  baseUrl: './', // 打包后使用相对路径
  devServer: {
    // host: 'localhost',
    port: 8081,
    https: true,
    open: true // 自动打开浏览器
  }
}`
</script>

<template>
  <p><a href="https://cn.vuejs.org/">Vue 官网</a> · <a href="https://cli.vuejs.org/">Vue CLI 文档</a></p>
  <h2>安装与卸载</h2>
  <p>先<RouterLink to="/cmd">安装 Node.js</RouterLink>。卸载旧版后，可检查 <code>C:\Users\xxxxx\AppData\Roaming\npm</code> 下是否有残留文件。</p>
  <Command title="全局安装" code="npm install -g @vue/cli" />
  <Command title="全局卸载" code="npm uninstall @vue/cli -g" />
  <Command title="查看版本（大写 V）" code="vue -V" />
  <h2>创建项目</h2>
  <Command title="方式一 · 图形界面" code="vue ui" />
  <Command title="方式二 · 命令行" code="vue create hello-world" />
  <p>可以使用默认的 Babel 和 ESLint 预设，或手动选择所需功能。</p>
  <h2>启动</h2>
  <Command title="安装依赖" code="cnpm i" />
  <Command title="启动开发服务" code="npm run serve" />
  <Command title="打包" code="npm run build" />
  <h2>vue.config.js</h2>
  <p>Vue CLI 3 精简了配置文件，可在项目根目录下新建 vue.config.js 自定义构建路径和开发服务器。</p>
  <Command :code="config" />
</template>
