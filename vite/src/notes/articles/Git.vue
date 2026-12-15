<script setup>
import Command from '../Command.vue'
import { asset } from '../assets'

const branches = [
  ['查看所有分支', 'git branch -a', 'git branch -a'],
  ['查看本地分支', 'git branch', 'git branch'],
  ['检出远程分支，使用未被占用的本地分支名', 'git checkout -b 本地分支名 origin/远程分支名', '拉取远程分支到本地'],
  ['确认本地分支', 'git branch', '查看本地分支'],
  ['创建并切换到本地分支', 'git checkout -b 本地分支名'],
  ['切换分支', 'git checkout 本地分支名', '本地切换回master分支'],
  ['强制删除本地分支', 'git branch -D 本地分支名', '删除本地分支'],
  ['删除远程分支', 'git push origin --delete 远程分支名', '删除远程分支'],
  ['合并到当前分支，合并后可推送至远程', 'git merge 某分支名'],
]
</script>

<template>
  <h2>仓库</h2>
  <Command title="克隆仓库" code="git clone https://git.XXXX.git" />
  <Command title="初始化仓库" code="git init" />
  <Command title="查看当前仓库的远程地址" code="git remote -v" />
  <Command title="移除远程地址" code="git remote rm origin" />
  <Command title="添加远程地址" code="git remote add originxxx https://git.XXXX.git" />
  <h2>提交与推送</h2>
  <Command title="暂存所有修改" code="git add -A" />
  <Command title="提交并添加日志" code="git commit -m '日志xx'" />
  <Command title="拉取最新代码" code="git pull origin master" />
  <Command title="推送提交" code="git push origin master" />
  <a href="https://www.jianshu.com/p/835e0a48c825">首次提交时本地缺少 README.md 的处理方法</a>
  <h2>分支</h2>
  <Command title="同步远程新建的分支列表" code="git fetch" />
  <Command v-for="[title, code, image] in branches" :key="title" :title="title" :code="code"
    :image="image && asset('git/' + image + '.png')" />
  <p><a :href="asset('git/gitall.jpg')">查看 Git 命令速查图</a></p>
  <h2>工作区</h2>
  <Command title="暂时忽略已跟踪文件的本地修改" code="git update-index --assume-unchanged xxx.html" />
  <Command title="恢复检查" code="git update-index --no-assume-unchanged xxx.html" />
  <Command title="丢弃 readme.txt 的未暂存修改，注意保留分隔符 --" code="git checkout -- readme.txt" />
</template>
