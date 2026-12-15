<script setup>
import Command from '../Command.vue'
</script>

<template>
  <h2>模块</h2>
  <p>使用 import 引入模块，使用 export 导出变量、函数或类。</p>
  <h2>对象方法简写</h2>
  <Command :code="'const options = { data() { return \'\' } }'" />
  <Command title="等价写法" :code="'const options = { data: function () { return \'\' } }'" />
  <h2>变量声明</h2>
  <p>let 和 const 都有块级作用域。const 声明的变量不能重新赋值。</p>
</template>
