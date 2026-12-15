import { defineAsyncComponent } from 'vue'

export const pages = [
  { id: 'node', title: 'Node.js 安装与升级', label: 'Node.js', date: '2018-07-18', load: () => import('./articles/Node.vue') },
  { id: 'git', title: 'Git 常用命令', label: 'Git', date: '2018-08-23', load: () => import('./articles/Git.vue') },
  { id: 'angular', title: 'Angular CLI', date: '2018-06-22', load: () => import('./articles/Angular.vue') },
  { id: 'vue2', title: 'Vue CLI 2.x', date: '2018-08-21', load: () => import('./articles/VueTwo.vue') },
  { id: 'vue3', title: 'Vue CLI 3.x', date: '2018-08-23', load: () => import('./articles/VueThree.vue') },
  { id: 'basics', title: 'Node 与 Vue 基础', load: () => import('./articles/Basics.vue') },
  { id: 'es6', title: 'ES6 语法', load: () => import('./articles/ES.vue') },
  { id: 'npm', title: 'npm 与 Angular', date: '2018-06-22', load: () => import('./articles/Npm.vue') },
  { id: 'webrtc', title: 'WebRTC 本地预览', load: () => import('./articles/Camera.vue') },
].map(({ load, ...page }) => ({ ...page, component: defineAsyncComponent(load) }))
