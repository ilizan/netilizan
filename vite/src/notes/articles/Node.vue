<script setup>
import Command from '../Command.vue'
import { asset } from '../assets'

const commands = [
  ['查看 Node.js 版本', 'node -v', 'node-v'],
  ['查看 npm 版本', 'npm -v', 'npm-v'],
  ['查看 npm 配置和模块安装目录', 'npm config ls', 'npm-config-ls'],
  ['通过国内镜像安装 cnpm（可选）', 'npm install -g cnpm --registry=https://registry.npmmirror.com', 'cnpm'],
  ['查看 cnpm 版本', 'cnpm -v', 'cnpm-v'],
]
</script>

<template>
  <h2>安装</h2>
  <p>从 <a href="https://nodejs.org/zh-cn/download">Node.js 官网</a>下载对应系统的安装程序，按提示安装后打开终端。</p>
  <h2>常用命令</h2>
  <Command v-for="[title, code, image] in commands" :key="code" :title="title" :code="code"
    :image="asset('node/' + image + '.png')" />
  <p>笔记截图使用的旧淘宝镜像已迁移到 <a href="https://npmmirror.com/">npmmirror</a>。</p>
  <h2>升级 Node.js</h2>
  <p>先确认本地 Node.js 和 npm 版本。</p>
  <Command :code="'node -v\nnpm -v'" />
  <p>从 <a href="https://nodejs.org/zh-cn/">Node.js 官网</a>下载 LTS 版，覆盖原安装。重新打开终端，再次运行以上命令，确认版本已更新。</p>
</template>
