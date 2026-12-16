<template>
  <!-- One paint library shared by the ingredient tray, cake and flying pieces. -->
  <svg aria-hidden="true" width="0" height="0" style="position:absolute;pointer-events:none">
    <defs>
      <linearGradient id="leaf" x2=".1" y2="1">
        <stop stop-color="#c4ec66"/><stop offset=".5" stop-color="#87cf4c"/><stop offset="1" stop-color="#4aaf5c"/>
      </linearGradient>
      <radialGradient id="freshRed" cx=".34" cy=".18" r=".83">
        <stop stop-color="#ff9a89"/><stop offset=".49" stop-color="#ff505c"/><stop offset="1" stop-color="#da263e"/>
      </radialGradient>
      <radialGradient id="freshBerry" cx=".38" cy=".28" r=".7">
        <stop stop-color="#b9cdff"/><stop offset=".47" stop-color="#7c8ce5"/><stop offset="1" stop-color="#5054a5"/>
      </radialGradient>
      <linearGradient id="sunshine" x2=".1" y2="1">
        <stop stop-color="#fff895"/><stop offset=".4" stop-color="#ffe356"/><stop offset="1" stop-color="#ff9f27"/>
      </linearGradient>
      <linearGradient id="petal" x2="0" y2="1">
        <stop stop-color="#fff9fc"/><stop offset=".5" stop-color="#ffbfe3"/><stop offset="1" stop-color="#ff84a6"/>
      </linearGradient>
      <g id="drip-cream" stroke-linejoin="round">
        <path d="M14 65Q9 55 24 46Q20 35 35 28Q50 21 48 7Q66 12 65 27Q84 33 76 46Q95 51 85 66Q99 77 81 87Q55 99 20 88Q1 80 14 65Z"
          fill="var(--base)" stroke="var(--edge)" stroke-width="3.5"/>
        <path d="M14 65Q76 66 76 45Q79 61 54 68Q84 68 86 63Q89 82 15 80Q38 92 87 77Q75 98 23 87Q6 82 14 65M25 46Q60 42 65 26Q70 48 25 46" fill="var(--shade)"/>
        <path d="M34 38Q51 30 52 21M23 57Q35 57 42 54M20 73L34 74" stroke="var(--light)" stroke-width="7" stroke-linecap="round"/>
      </g>
      <g id="piece-strawberry" stroke-linejoin="round" stroke-linecap="round">
        <path d="M48 94C26 89-13 32 30 22Q50 17 69 23C110 31 70 91 52 94Z" fill="url(#freshRed)" stroke="#be3943" stroke-width="3"/>
        <path d="M25 52Q18 42 30 36" fill="none" stroke="#ffc9c0" stroke-width="6"/>
        <path v-for="(row,i) in [[36,50,64],[29,43,57,71],[37,50,63],[45,55]]" :key="i"
          :d="row.map(x=>'M'+x+' '+(42+12*i)+'v2').join('')" stroke="#ffdf89" stroke-width="3.3"/>
        <path d="M47 19C28 4 16 16 17 16L34 23L20 32Q29 35 43 28L50 39L56 26Q65 33 80 30L66 21L80 13Q64 6 54 18L58 7Q56 3 50 5Z" fill="url(#leaf)" stroke="#4b953c" stroke-width="3"/>
      </g>
      <g id="one-berry">
        <circle r="23" fill="url(#freshBerry)" stroke="#524793" stroke-width="3"/>
        <path d="M-12-13q-5 4-5 9" stroke="#e4faff" stroke-width="4.7" stroke-linecap="round"/>
        <path d="M3-12l5 4 6-1-3 6 3 5-7-1-6 4 1-7-4-4 5-1Z" fill="#444287" stroke="#7a78c4" stroke-width="1.2"/>
      </g>
      <g id="piece-blueberry">
        <path d="M42 45Q43 12 77 6Q79 38 42 45Z" fill="url(#leaf)" stroke="#438b52" stroke-width="3"/>
        <use href="#one-berry" x="42" y="36"/><use href="#one-berry" x="69" y="60"/>
        <use href="#one-berry" transform="translate(32 67) rotate(-18)"/>
      </g>
      <g id="piece-orange">
        <circle cx="50" cy="51" r="42" fill="url(#sunshine)" stroke="#e68129" stroke-width="3.4"/>
        <circle cx="50" cy="50" r="36" fill="#fff4ba"/>
        <path v-for="i in 8" :key="i" :transform="'rotate('+45*i+' 50 50)'" d="M48 45Q50 49 52 45L61 23Q64 17 51 17Q36 17 39 23Z"
          :fill="i%2?'#ffab25':'#ffbf2f'"/>
        <path d="M24 35Q28 28 35 25M22 42v2" stroke="white" stroke-width="5" stroke-linecap="round"/>
      </g>
      <g id="piece-cherry">
        <path d="M30 61Q56 21 52 9Q60 22 71 61" fill="none" stroke="#709240" stroke-width="5" stroke-linecap="round"/>
        <path d="M53 12Q22-1 13 31Q38 34 53 12Z" fill="url(#leaf)" stroke="#4c9f48" stroke-width="3"/>
        <g v-for="(x,i) in [29,70]" :key="i" :transform="'translate('+x+' '+(69-i*6)+')'">
          <path d="M0-19C-26-28-30 18-2 22C23 25 30-24 0-19Z" fill="url(#freshRed)" stroke="#b93446" stroke-width="3.3"/>
          <path d="M-12-3q0-5 5-7" stroke="#ffdfd1" stroke-width="5.8" stroke-linecap="round"/>
        </g>
      </g>
      <g id="piece-kiwi">
        <circle cx="50" cy="51" r="42" fill="url(#leaf)" stroke="#529f46" stroke-width="3.4"/>
        <g v-for="i in 16" :key="i" :transform="'rotate('+22.5*i+' 50 50)'">
          <path d="M50 45L49 19" stroke="#d4ee76" stroke-width="3.3"/>
          <ellipse cx="48" cy="28" rx="1.7" ry="3.2" fill="#5a5728"/>
        </g>
        <circle cx="50" cy="50" r="14" fill="#fff3bf"/>
        <path d="M21 40Q23 31 33 25" stroke="#f7ffd0" stroke-width="5" stroke-linecap="round"/>
      </g>
      <g id="piece-star">
        <path d="M43 13Q50-1 58 13L68 32L87 35Q101 38 91 49L76 64L79 83Q80 97 67 90L50 80L31 90Q18 96 21 81L24 64L10 50Q-2 38 14 35L33 32Z"
          fill="url(#sunshine)" stroke="#e99126" stroke-width="3.5"/>
        <path d="M40 33L49 16" stroke="#fffbcf" stroke-width="6" stroke-linecap="round"/>
        <path d="M36 49v5m28-5v5m-19 3q5 6 10 0" stroke="#9a5123" stroke-width="4" stroke-linecap="round" fill="none"/>
      </g>
      <g id="piece-heart">
        <path d="M50 89C-27 44 18-12 50 26C88-12 123 46 50 89Z" fill="url(#freshRed)" stroke="#c83c57" stroke-width="3.5"/>
        <path d="M21 40Q21 30 34 27" stroke="#ffdcd4" stroke-width="8" stroke-linecap="round" fill="none"/>
      </g>
      <g id="piece-rainbow" fill="none">
        <path v-for="(color,i) in ['#db657b','#ff8399','#ffd265','#7dd9ae','#71bffd','#b787df']" :key="color"
          :d="'M'+(9+i*6)+' 68C'+(9+i*6)+' '+(6+i*8)+' '+(91-i*6)+' '+(6+i*8)+' '+(91-i*6)+' 68'" :stroke="color" :stroke-width="i?7:8"/>
        <path v-for="x in [2,62]" :key="x" :transform="'translate('+x+' 57)'"
          d="M9 9Q12-4 24 4Q27-1 32 10C42 18 37 27 28 25H8Q-6 20 9 9Z" fill="white" stroke="#b09cd7" stroke-width="2.3"/>
      </g>
      <g id="piece-flower">
        <path v-for="i in 5" :key="i" :transform="'rotate('+i*72+' 50 50)'" d="M49 53Q12 23 38 10Q58-2 66 19Q72 34 49 53"
          fill="url(#petal)" stroke="#e87b9b" stroke-width="3"/>
        <circle cx="50" cy="50" r="16" fill="url(#sunshine)" stroke="#f19d35" stroke-width="3"/>
      </g>
      <g id="piece-bow" fill="url(#petal)" stroke="#dd607e" stroke-width="3.4" stroke-linejoin="round">
        <path d="M44 46L20 82L34 80L41 91L51 57L63 90L69 77L82 81L59 42Z"/>
        <path d="M50 43Q7-2 7 36T50 53Q93 77 93 39T50 43Z"/>
        <path d="M30 40L47 47L69 39" fill="none"/>
        <rect x="39" y="32" width="22" height="26" rx="9"/>
      </g>
    </defs>
  </svg>
</template>
