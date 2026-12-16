<template>
  <div class="kitchen" aria-hidden="true">
    <div class="wall">
      <img class="jars" src="./art/shelf.svg" alt="" />
      <img class="window" src="./art/window.svg" alt="" />
      <div class="rail"></div>
    </div>
    <div class="cloth"></div>
    <div class="awning"></div>
    <img src="./art/flowers.svg" class="flowers" alt="" />
  </div>
</template>

<style scoped>
.kitchen { position:absolute; inset:0; overflow:hidden; pointer-events:none; }
.wall {
  position:absolute;
  inset:0 0 auto;
  height:var(--horizon);
  background:
    radial-gradient(ellipse at center 56%, #fffef1c7, transparent 66%),
    linear-gradient(#ffc982a1, transparent 42%, #ffdf9e88),
    repeating-linear-gradient(90deg, #ffefd9 0 4%, #ffe0cf 4% 8%);
}
.rail {
  position:absolute;
  bottom:0;
  width:100%;
  height:15%;
  border-block: .34em solid #e9a374;
  box-shadow:inset 0 5px #ffd19a, inset 0 -6px #ed9765;
  background:linear-gradient(#ffc989 0 34%,#f2a368 35% 40%,#ffb477 42%);
}
.window, .jars { position:absolute; filter:drop-shadow(0 6px 0 #b55d3c15); }
.window { width:min(37%, 49vh); right:-1%; bottom:10%; }
.jars { width:min(32%, 45vh); left:-2%; top:31%; opacity:.92; }
.cloth {
  position:absolute; inset:var(--horizon) 0 0;
  background:
    linear-gradient(#ffcb9f55, transparent 35%),
    repeating-linear-gradient(#ff939624 0 50%,transparent 50% 100%) 0 0 / 100% 8.5vh,
    repeating-linear-gradient(90deg,#ff939624 0 50%,transparent 50% 100%) center / 10vh 100%,#fff3de;
  border-top:4px solid #fff7d6;
  box-shadow:inset 0 5px 0 #ffc898;
}
.awning {
  position:absolute; inset:0 0 auto; height:14%;
  background:url('./art/canopy.svg') repeat-x center top / auto 100%;
  filter:drop-shadow(0 8px 3px #be663f2c);
}
.flowers {
  position:absolute; top:calc(var(--horizon) + 4%);
  right:5%; width:min(15.5%,23vh); transform:translateY(-94%);
  filter:drop-shadow(0 7px 0 #bc603127);
}
@media (max-aspect-ratio: 1/1) {
  .jars { width:42%; left:-14%; top:43%; }
  .window { width:56%; right:-15%; bottom:20%; }
  .flowers { width:20%; right:-6%; }
  .awning { height:10%; }
}
</style>
