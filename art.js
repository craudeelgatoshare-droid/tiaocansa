/* =========================================================
   TIÃO GAMES — artes vetoriais dos cartões (uma cena por jogo)
   ========================================================= */

function artSVG(id, bg1, bg2, glow, inner){
  return `<svg class="art" viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/>
      </linearGradient>
      <radialGradient id="gl${id}" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="${glow}" stop-opacity=".85"/>
        <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="vg${id}" cx=".5" cy=".45" r=".8">
        <stop offset=".5" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#05060d" stop-opacity=".55"/>
      </radialGradient>
    </defs>
    <rect width="320" height="150" fill="url(#bg${id})"/>
    <ellipse cx="248" cy="34" rx="96" ry="76" fill="url(#gl${id})"/>
    ${inner}
    <path d="M-20 150 L96 -10 L142 -10 L26 150Z" fill="#fff" opacity=".05"/>
    <path d="M36 150 L152 -10 L176 -10 L60 150Z" fill="#fff" opacity=".035"/>
    <rect width="320" height="150" fill="url(#vg${id})"/>
  </svg>`;
}

/* mascote em miniatura (frente), usado em várias cenas */
function artMascot(x, y, s, o){
  o = o || {};
  const jacket = o.jacket || '#f2901e';
  const jacket2 = o.jacket2 || '#d9770f';
  const shirt = o.shirt || '#2f6fd0';
  const hair = o.hair || '#4a2c17';
  const skin = o.skin || '#f0bd85';
  const pants = o.pants || '#1e2e5c';
  const shoes = o.shoes || '#12131c';
  const cap = o.cap || null;
  const print = o.print || null;
  const outline = '#140b08';
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${outline}" stroke-width="1.3" stroke-linejoin="round">
    <rect x="4" y="32" width="5" height="6" fill="${pants}"/>
    <rect x="17" y="32" width="5" height="6" fill="${pants}"/>
    <rect x="3" y="37" width="7" height="3" rx="1" fill="${shoes}"/>
    <rect x="16" y="37" width="7" height="3" rx="1" fill="${shoes}"/>
    <rect x="3" y="21" width="20" height="12" rx="2" fill="${jacket}"/>
    <rect x="20" y="21" width="4" height="12" fill="${jacket2}"/>
    <rect x="10" y="21" width="6" height="12" fill="${shirt}"/>
    ${print === 'circle' ? `<circle cx="13" cy="27" r="2.4" fill="#111" stroke="none"/>` : ''}
    <rect x="0" y="22" width="4" height="8" fill="${jacket}"/>
    <rect x="22" y="22" width="4" height="8" fill="${jacket2}"/>
    <rect x="0" y="28" width="4" height="3" fill="${skin}"/>
    <rect x="22" y="28" width="4" height="3" fill="${skin}"/>
    <rect x="4" y="6" width="18" height="16" rx="2" fill="${skin}"/>
    <path d="M3 12 Q3 3 13 3 Q23 3 23 12 L23 15 L20 15 L20 9 Q17 7 13 7 Q9 7 6 9 L6 15 L3 15Z" fill="${hair}"/>
    <rect x="8" y="12" width="2" height="3" fill="#141018" stroke="none"/>
    <rect x="16" y="12" width="2" height="3" fill="#141018" stroke="none"/>
    <path d="M11 18 Q13 19.5 15 18" fill="none" stroke="#7a3323" stroke-width="1"/>
    ${cap ? `<path d="M3 6 L23 6 L23 3 Q13 -1 3 3Z" fill="${cap}" stroke-width="1.2"/>
      <rect x="18" y="5" width="7" height="3" rx="1.5" fill="${cap}" stroke-width="1.2"/>
      <rect x="4" y="7" width="15" height="1.6" fill="rgba(0,0,0,.35)" stroke="none"/>` : ''}
  </g>`;
}

const GAME_ART = {};

/* 1 — Escape da Lava */
GAME_ART[1] = artSVG(1, '#3a0614', '#12040c', '#ff7a18', `
  <circle cx="252" cy="40" r="17" fill="#ffdf6b" opacity=".85"/>
  <g fill="#ffb000" opacity=".8">
    <circle cx="60" cy="34" r="2"/><circle cx="92" cy="20" r="1.5"/><circle cx="284" cy="22" r="2"/>
    <circle cx="210" cy="26" r="1.4"/><circle cx="150" cy="16" r="1.6"/>
  </g>
  <g stroke="#160812" stroke-width="2.5" stroke-linejoin="round">
    <rect x="24" y="86" width="76" height="15" rx="5" fill="#2b2030"/>
    <rect x="124" y="62" width="64" height="14" rx="5" fill="#2b2030"/>
    <rect x="220" y="92" width="74" height="15" rx="5" fill="#2b2030"/>
  </g>
  ${artMascot(178, 24, 1.35, {})}
  <g stroke="#1a0712" stroke-width="2.5" stroke-linejoin="round">
    <path d="M0 116 Q40 104 80 114 T160 110 T240 118 T320 108 L320 150 L0 150Z" fill="#ff5b1f"/>
    <path d="M0 131 Q60 121 120 131 T240 127 T320 133 L320 150 L0 150Z" fill="#ffd166"/>
  </g>
  <g fill="#ffcf3d">
    <circle cx="48" cy="124" r="2.2"/><circle cx="112" cy="136" r="1.8"/><circle cx="206" cy="128" r="2.4"/>
  </g>
`);

/* 2 — Mansão Sombria */
GAME_ART[2] = artSVG(2, '#1b1038', '#06050e', '#8b5cff', `
  <circle cx="266" cy="36" r="15" fill="#ffe6b0" opacity=".9"/>
  <circle cx="260" cy="31" r="13" fill="#1b1038" opacity=".55"/>
  <path d="M0 150 L74 86 L136 150Z" fill="rgba(255,214,102,.07)"/>
  <g fill="#160d2a" stroke="#0a0614" stroke-width="2.4" stroke-linejoin="round">
    <rect x="86" y="66" width="136" height="70"/>
    <path d="M78 66 L154 26 L230 66Z"/>
    <rect x="60" y="82" width="34" height="54"/>
    <path d="M54 82 L77 58 L100 82Z"/>
    <rect x="214" y="82" width="34" height="54"/>
    <path d="M208 82 L231 58 L254 82Z"/>
    <rect x="146" y="18" width="10" height="18"/>
  </g>
  <g fill="#ffd166" opacity=".92">
    <rect x="102" y="80" width="12" height="16" rx="2"/>
    <rect x="130" y="80" width="12" height="16" rx="2"/>
    <rect x="170" y="80" width="12" height="16" rx="2"/>
    <rect x="198" y="80" width="12" height="16" rx="2"/>
    <rect x="146" y="104" width="16" height="26" rx="7"/>
  </g>
  <g fill="#dfe4ff">
    <path d="M60 44 q10 -14 22 0 q4 12 -4 20 l-3 -6 -4 6 -4 -6 -3 6 q-8 -8 -4 -20Z" opacity=".92"/>
    <circle cx="68" cy="46" r="2" fill="#241b4a"/><circle cx="76" cy="46" r="2" fill="#241b4a"/>
  </g>
  <g fill="#dfe4ff" opacity=".7">
    <path d="M246 76 q8 -11 17 0 q3 9 -3 15 l-2 -5 -3 5 -3 -5 -2 5 q-6 -6 -4 -15Z"/>
    <circle cx="252" cy="78" r="1.6" fill="#241b4a"/><circle cx="258" cy="78" r="1.6" fill="#241b4a"/>
  </g>
  ${artMascot(22, 88, 0.95, {})}
  <path d="M52 106 L112 66 L138 92 L58 126Z" fill="rgba(255,214,102,.12)"/>
`);

/* 3 — Corrida Neon */
GAME_ART[3] = artSVG(3, '#041220', '#03060f', '#00e0ff', `
  <g fill="#0a1c33" stroke="#061020" stroke-width="2">
    <rect x="8" y="62" width="26" height="46"/><rect x="42" y="48" width="20" height="60"/>
    <rect x="70" y="70" width="30" height="38"/><rect x="228" y="54" width="22" height="54"/>
    <rect x="258" y="66" width="28" height="42"/><rect x="292" y="50" width="20" height="58"/>
  </g>
  <g fill="#00e0ff" opacity=".6">
    <rect x="14" y="70" width="4" height="4"/><rect x="24" y="80" width="4" height="4"/>
    <rect x="48" y="56" width="4" height="4"/><rect x="236" y="62" width="4" height="4"/>
    <rect x="266" y="74" width="4" height="4"/><rect x="298" y="58" width="4" height="4"/>
  </g>
  <path d="M114 150 L206 150 L170 72 L150 72Z" fill="#0b1626" stroke="#0a0f1a" stroke-width="2"/>
  <g stroke-linecap="round">
    <path d="M158 108 L160 74" stroke="#00e0ff" stroke-width="2" opacity=".85"/>
    <path d="M148 116 L152 96" stroke="#ff3d8b" stroke-width="2" opacity=".7"/>
    <path d="M172 116 L168 96" stroke="#ff3d8b" stroke-width="2" opacity=".7"/>
    <path d="M128 150 L148 109" stroke="#00e0ff" stroke-width="2" opacity=".5"/>
    <path d="M192 150 L172 109" stroke="#00e0ff" stroke-width="2" opacity=".5"/>
  </g>
  <g stroke="#0a0b12" stroke-width="2.4" stroke-linejoin="round">
    <rect x="140" y="100" width="42" height="34" rx="7" fill="#ff3d3d"/>
    <rect x="146" y="94" width="30" height="12" rx="5" fill="#ff6b6b"/>
  </g>
  <rect x="150" y="102" width="22" height="9" rx="3" fill="#9fe8ff" opacity=".85"/>
  <g fill="#ffd166">
    <rect x="142" y="122" width="7" height="5" rx="2"/><rect x="173" y="122" width="7" height="5" rx="2"/>
  </g>
  <g stroke="#00e0ff" stroke-width="2" opacity=".55" stroke-linecap="round">
    <path d="M96 66 L64 66"/><path d="M92 78 L52 78"/><path d="M226 70 L258 70"/><path d="M232 82 L272 82"/>
  </g>
`);

/* 4 — Ilha Perdida */
GAME_ART[4] = artSVG(4, '#062a36', '#04141d', '#38ef7d', `
  <circle cx="252" cy="38" r="18" fill="#ffe08a" opacity=".85"/>
  <g stroke="#0a1a22" stroke-width="2" fill="none" opacity=".5">
    <path d="M0 106 Q40 100 80 106 T160 106 T240 106 T320 106"/>
    <path d="M0 120 Q46 114 92 120 T184 120 T276 120 T320 120"/>
    <path d="M0 136 Q52 130 104 136 T208 136 T320 136"/>
  </g>
  <ellipse cx="160" cy="116" rx="100" ry="26" fill="#f2d38a" stroke="#b98d4a" stroke-width="3"/>
  <ellipse cx="160" cy="110" rx="78" ry="17" fill="#ffe9ad"/>
  <path d="M198 102 q4 -42 16 -56" fill="none" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>
  <g fill="#36b15c" stroke="#145c2c" stroke-width="2">
    <path d="M214 46 q18 -10 28 2 q-16 8 -28 -2Z"/>
    <path d="M214 46 q-18 -10 -26 4 q16 6 26 -4Z"/>
    <path d="M214 46 q4 -20 22 -20 q-6 16 -22 20Z"/>
    <path d="M214 46 q-10 -18 -30 -14 q8 16 30 14Z"/>
  </g>
  <g transform="translate(88 96)">
    <rect x="0" y="6" width="30" height="18" rx="3" fill="#b06a2c" stroke="#5c3212" stroke-width="2.5"/>
    <path d="M0 6 q15 -12 30 0" fill="#d38b3f" stroke="#5c3212" stroke-width="2.5"/>
    <rect x="12" y="10" width="7" height="8" rx="2" fill="#ffd166" stroke="#5c3212" stroke-width="1.6"/>
  </g>
  <g transform="translate(238 108)" stroke="#5c1414" stroke-width="2">
    <ellipse cx="14" cy="10" rx="14" ry="9" fill="#ff4f4f"/>
    <path d="M-2 4 l-9 -5 l3 8Z" fill="#ff4f4f"/><path d="M30 4 l9 -5 l-3 8Z" fill="#ff4f4f"/>
    <circle cx="9" cy="7" r="2" fill="#231018" stroke="none"/><circle cx="19" cy="7" r="2" fill="#231018" stroke="none"/>
  </g>
  <g fill="#ffe08a" opacity=".9">
    <circle cx="66" cy="122" r="1.7"/><circle cx="206" cy="126" r="1.4"/><circle cx="146" cy="132" r="1.6"/>
  </g>
`);

/* 5 — Genius das Cores */
GAME_ART[5] = artSVG(5, '#1b0a2e', '#080412', '#ffd166', `
  <circle cx="160" cy="78" r="62" fill="#0d0718" stroke="#2a1840" stroke-width="3"/>
  <g stroke="#0d0718" stroke-width="3" stroke-linejoin="round">
    <path d="M160 78 L160 16 A62 62 0 0 1 213 47 Z" fill="#ffd166" opacity=".95"/>
    <path d="M160 78 L213 47 A62 62 0 0 1 213 109 Z" fill="#2f8cff" opacity=".95"/>
    <path d="M160 78 L213 109 A62 62 0 0 1 160 140 Z" fill="#ff3d8b" opacity=".95"/>
    <path d="M160 78 L160 140 A62 62 0 0 1 107 109 Z" fill="#3ddc84" opacity=".95"/>
    <path d="M160 78 L107 109 A62 62 0 0 1 107 47 Z" fill="#b48cff" opacity=".95"/>
    <path d="M160 78 L107 47 A62 62 0 0 1 160 16 Z" fill="#ff7a3d" opacity=".95"/>
  </g>
  <circle cx="160" cy="78" r="19" fill="#0d0718" stroke="#3a2a58" stroke-width="2.5"/>
  <circle cx="160" cy="78" r="8" fill="#ffd166" opacity=".9"/>
  <g fill="#fff" opacity=".45">
    <path d="M138 34 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z"/>
    <circle cx="236" cy="42" r="2"/><circle cx="248" cy="104" r="1.7"/><circle cx="74" cy="70" r="1.8"/>
  </g>
  <g fill="#ffd166" opacity=".85">
    <path d="M58 116 l2.6 6 6 2.6 -6 2.6 -2.6 6 -2.6 -6 -6 -2.6 6 -2.6Z"/>
    <path d="M262 118 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z"/>
  </g>
`);

/* 6 — Zumbi City */
GAME_ART[6] = artSVG(6, '#0b1220', '#05070d', '#9bd44a', `
  <circle cx="252" cy="36" r="16" fill="#ff8a7a" opacity=".8"/>
  <circle cx="246" cy="32" r="13" fill="#0b1220" opacity=".6"/>
  <g fill="#0a101c" stroke="#060910" stroke-width="2">
    <rect x="10" y="58" width="34" height="52"/><rect x="52" y="40" width="26" height="70"/>
    <rect x="86" y="66" width="30" height="44"/><rect x="206" y="52" width="30" height="58"/>
    <rect x="244" y="66" width="24" height="44"/><rect x="276" y="44" width="34" height="66"/>
  </g>
  <g fill="#ffd166" opacity=".55">
    <rect x="18" y="66" width="4" height="4"/><rect x="32" y="80" width="4" height="4"/>
    <rect x="60" y="50" width="4" height="4"/><rect x="68" y="72" width="4" height="4"/>
    <rect x="216" y="62" width="4" height="4"/><rect x="284" y="54" width="4" height="4"/>
  </g>
  <rect x="0" y="108" width="320" height="42" fill="#0d131a"/>
  <g stroke="#3a2a1a" stroke-width="2.5">
    <rect x="118" y="112" width="84" height="12" rx="3" fill="#6b4a2a"/>
    <rect x="124" y="102" width="72" height="10" rx="3" fill="#8a6238"/>
  </g>
  <g stroke="#08130b" stroke-width="2.2" stroke-linejoin="round">
    <path d="M52 96 q-4 -28 20 -28 q24 0 20 28Z" fill="#8fce6b"/>
    <path d="M196 100 q-3 -24 17 -24 q21 0 17 24Z" fill="#79b85a"/>
    <path d="M244 108 q-3 -20 14 -20 q17 0 14 20Z" fill="#8fce6b"/>
  </g>
  <g fill="#1b2a12">
    <circle cx="66" cy="82" r="2.4"/><circle cx="80" cy="82" r="2.4"/>
    <rect x="66" y="88" width="14" height="2.4" rx="1"/>
    <circle cx="208" cy="88" r="2.2"/><circle cx="220" cy="88" r="2.2"/>
  </g>
  <g transform="translate(150 118)">
    <rect x="0" y="0" width="10" height="16" rx="3" fill="#2b3a48" stroke="#141c24" stroke-width="1.5"/>
    <rect x="-2" y="-4" width="34" height="10" rx="4" fill="#3f5262" stroke="#141c24" stroke-width="2"/>
    <circle cx="36" cy="1" r="7" fill="#ffd166" opacity=".55"/>
  </g>
`);

/* 7 — Sky Parkour */
GAME_ART[7] = artSVG(7, '#1d0738', '#060412', '#b56cff', `
  <g fill="#e9e6ff">
    <circle cx="40" cy="26" r="1.6"/><circle cx="96" cy="16" r="1.2"/><circle cx="156" cy="30" r="1.8"/>
    <circle cx="220" cy="18" r="1.3"/><circle cx="284" cy="38" r="1.6"/><circle cx="262" cy="90" r="1.2"/>
    <circle cx="60" cy="74" r="1.4"/><circle cx="118" cy="58" r="1.1"/>
  </g>
  <g stroke="#0e0618" stroke-width="2.5" stroke-linejoin="round">
    <rect x="28" y="104" width="74" height="13" rx="6" fill="#2c1552"/>
    <rect x="118" y="76" width="66" height="12" rx="6" fill="#2c1552"/>
    <rect x="208" y="48" width="72" height="12" rx="6" fill="#2c1552"/>
  </g>
  <g fill="#b56cff">
    <rect x="28" y="104" width="74" height="3.5" rx="2"/>
    <rect x="118" y="76" width="66" height="3.5" rx="2"/>
    <rect x="208" y="48" width="72" height="3.5" rx="2"/>
  </g>
  ${artMascot(188, 8, 1.2, {})}
  <path d="M0 132 q40 -10 80 0 t80 0 t80 0 t80 0 l0 18 -320 0Z" fill="#ff2d55" opacity=".85"/>
  <path d="M0 132 q40 -10 80 0 t80 0 t80 0 t80 0" fill="none" stroke="#ff9ab0" stroke-width="3"/>
  <g fill="#ffd166">
    <path d="M102 40 l3.4 8 8 3.4 -8 3.4 -3.4 8 -3.4 -8 -8 -3.4 8 -3.4Z"/>
    <path d="M268 116 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4Z"/>
  </g>
  <g stroke="#b56cff" stroke-width="2" opacity=".5" stroke-linecap="round">
    <path d="M42 96 L30 82"/><path d="M132 68 L120 54"/><path d="M222 40 L210 26"/>
  </g>
`);

/* 8 — Batalha de Blocos */
GAME_ART[8] = artSVG(8, '#2a0716', '#0a0814', '#ff4b6e', `
  <g stroke="#12040c" stroke-width="2">
    <g fill="#ff4b6e">
      <rect x="34" y="26" width="58" height="14" rx="4"/><rect x="100" y="26" width="58" height="14" rx="4"/>
      <rect x="166" y="26" width="58" height="14" rx="4"/><rect x="232" y="26" width="54" height="14" rx="4"/>
    </g>
    <g fill="#ff9f1c">
      <rect x="34" y="46" width="58" height="14" rx="4"/><rect x="100" y="46" width="58" height="14" rx="4"/>
      <rect x="166" y="46" width="58" height="14" rx="4"/><rect x="232" y="46" width="54" height="14" rx="4"/>
    </g>
    <g fill="#00e0ff">
      <rect x="34" y="66" width="58" height="14" rx="4"/><rect x="100" y="66" width="58" height="14" rx="4"/>
      <rect x="166" y="66" width="58" height="14" rx="4"/><rect x="232" y="66" width="54" height="14" rx="4"/>
    </g>
    <g fill="#b6ff3d">
      <rect x="34" y="86" width="58" height="14" rx="4"/><rect x="100" y="86" width="58" height="14" rx="4"/>
      <rect x="166" y="86" width="58" height="14" rx="4"/><rect x="232" y="86" width="54" height="14" rx="4"/>
    </g>
  </g>
  <g fill="rgba(255,255,255,.4)">
    <rect x="39" y="29" width="22" height="3" rx="1.5"/><rect x="105" y="29" width="22" height="3" rx="1.5"/>
    <rect x="171" y="29" width="22" height="3" rx="1.5"/><rect x="237" y="29" width="22" height="3" rx="1.5"/>
  </g>
  <rect x="106" y="120" width="108" height="12" rx="6" fill="#00e0ff" stroke="#061a20" stroke-width="2"/>
  <circle cx="206" cy="110" r="7" fill="#fff3a8"/>
  <g stroke="#fff3a8" stroke-width="2" opacity=".55" stroke-linecap="round">
    <path d="M198 102 L186 92"/><path d="M194 112 L180 108"/><path d="M214 104 L226 94"/>
  </g>
  <g fill="#ffd166">
    <circle cx="60" cy="112" r="2"/><circle cx="86" cy="122" r="1.5"/><circle cx="252" cy="118" r="1.8"/>
  </g>
`);

/* 9 — Labirinto 3D */
GAME_ART[9] = artSVG(9, '#062826', '#041016', '#00ffc3', `
  <path d="M100 150 L230 150 L192 92 L128 92Z" fill="#0a2f2d"/>
  <path d="M0 0 L128 64 L128 92 L100 150 L0 150Z" fill="#0c3b38"/>
  <path d="M320 0 L192 64 L192 92 L230 150 L320 150Z" fill="#092f2c"/>
  <path d="M100 0 L220 0 L192 64 L128 64Z" fill="#0b3532"/>
  <rect x="136" y="44" width="48" height="52" fill="#05201e" stroke="#03110f" stroke-width="2"/>
  <rect x="150" y="58" width="20" height="34" rx="2" fill="#00ffc3" opacity=".8"/>
  <rect x="150" y="58" width="20" height="34" rx="2" fill="none" stroke="#b6ffea" stroke-width="2"/>
  <g stroke="#0f5a54" stroke-width="1.6" opacity=".7">
    <path d="M100 150 L128 92"/><path d="M230 150 L192 92"/>
    <path d="M86 120 L140 120"/><path d="M78 136 L150 136"/>
    <path d="M234 120 L180 120"/><path d="M242 136 L170 136"/>
    <path d="M128 108 L192 108"/><path d="M128 124 L192 124"/>
  </g>
  <g fill="#00ffc3" opacity=".5">
    <circle cx="160" cy="76" r="2"/><circle cx="50" cy="40" r="1.4"/><circle cx="270" cy="30" r="1.6"/>
  </g>
  <path d="M160 96 L160 132" stroke="#00ffc3" stroke-width="2" opacity=".25"/>
`);

/* 10 — Serpente Neon */
GAME_ART[10] = artSVG(10, '#04180f', '#04101a', '#b6ff3d', `
  <g stroke="#0a3a2a" stroke-width="1" opacity=".45">
    <path d="M0 30 H320"/><path d="M0 62 H320"/><path d="M0 94 H320"/><path d="M0 126 H320"/>
    <path d="M40 0 V150"/><path d="M100 0 V150"/><path d="M160 0 V150"/><path d="M220 0 V150"/><path d="M280 0 V150"/>
  </g>
  <g stroke="#08140b" stroke-width="2.2" stroke-linejoin="round">
    <rect x="56" y="96" width="18" height="18" rx="5" fill="#4fd35a"/>
    <rect x="76" y="96" width="18" height="18" rx="5" fill="#69e05a"/>
    <rect x="96" y="96" width="18" height="18" rx="5" fill="#86ec5a"/>
    <rect x="116" y="96" width="18" height="18" rx="5" fill="#a4f75a"/>
    <rect x="136" y="96" width="18" height="18" rx="5" fill="#b6ff3d"/>
    <rect x="156" y="78" width="18" height="18" rx="5" fill="#9cf04a"/>
    <rect x="176" y="78" width="18" height="18" rx="5" fill="#5ae08a"/>
    <rect x="196" y="78" width="18" height="18" rx="5" fill="#22d6b0"/>
    <rect x="216" y="78" width="18" height="18" rx="5" fill="#00e0ff"/>
  </g>
  <g stroke="#06140e" stroke-width="2">
    <rect x="234" y="76" width="22" height="22" rx="6" fill="#7cf7ff"/>
  </g>
  <g fill="#07222b">
    <circle cx="241" cy="83" r="2.2"/><circle cx="251" cy="83" r="2.2"/>
  </g>
  <path d="M260 88 q8 0 12 4 M268 96 q6 2 6 7" stroke="#ff3d8b" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <g transform="translate(270 44)">
    <circle r="11" fill="#ff4f6e" stroke="#4a0a18" stroke-width="2.5"/>
    <path d="M0 -11 q2 -8 8 -9 q-2 7 -8 9Z" fill="#67e05a" stroke="#1d4a12" stroke-width="1.6"/>
    <circle cx="-3" cy="-2" r="2" fill="#fff" opacity=".7"/>
  </g>
  <g fill="#b6ff3d" opacity=".7">
    <circle cx="60" cy="42" r="2"/><circle cx="120" cy="26" r="1.5"/><circle cx="246" cy="126" r="1.7"/>
  </g>
`);

/* 11 — Invasão Alien */
GAME_ART[11] = artSVG(11, '#060c1e', '#03060f', '#2f8cff', `
  <g fill="#dfe8ff">
    <circle cx="26" cy="30" r="1.4"/><circle cx="80" cy="18" r="1.1"/><circle cx="140" cy="32" r="1.6"/>
    <circle cx="206" cy="16" r="1.2"/><circle cx="272" cy="42" r="1.5"/><circle cx="296" cy="92" r="1.1"/>
    <circle cx="34" cy="86" r="1.3"/><circle cx="110" cy="60" r="1"/>
  </g>
  <path d="M160 58 L118 118 L202 118Z" fill="rgba(0,224,255,.10)"/>
  <g stroke="#081020" stroke-width="2.4" stroke-linejoin="round">
    <ellipse cx="160" cy="44" rx="46" ry="16" fill="#9aa0c0"/>
    <path d="M132 40 q0 -22 28 -22 q28 0 28 22Z" fill="#b8d4ff"/>
    <ellipse cx="160" cy="47" rx="20" ry="7" fill="#00e0ff" opacity=".65"/>
  </g>
  <g fill="#ffd166">
    <circle cx="136" cy="48" r="3"/><circle cx="152" cy="50" r="3"/><circle cx="168" cy="50" r="3"/><circle cx="184" cy="48" r="3"/>
  </g>
  <g stroke="#08130b" stroke-width="2">
    <g fill="#8fce6b">
      <path d="M52 66 q-4 -22 16 -22 q20 0 16 22Z"/>
      <path d="M240 72 q-4 -20 15 -20 q19 0 15 20Z"/>
    </g>
  </g>
  <g fill="#20300f"><circle cx="64" cy="56" r="2"/><circle cx="74" cy="56" r="2"/><circle cx="250" cy="64" r="1.8"/><circle cx="259" cy="64" r="1.8"/></g>
  <g stroke="#ff3d8b" stroke-width="2.4" stroke-linecap="round" opacity=".9">
    <path d="M66 72 L80 96"/><path d="M252 76 L238 100"/>
  </g>
  <g stroke="#081424" stroke-width="2.4" stroke-linejoin="round">
    <path d="M270 126 L290 126 L284 112 L276 112Z" fill="#c9d4e8"/>
    <path d="M278 112 L278 104 L282 104 L282 112" fill="#c9d4e8"/>
  </g>
  <circle cx="280" cy="101" r="3" fill="#00e0ff"/>
  <g fill="#ffd166"><circle cx="176" cy="128" r="2"/><circle cx="196" cy="136" r="1.4"/><circle cx="118" cy="132" r="1.6"/></g>
`);

/* 12 — Torre Infinita */
GAME_ART[12] = artSVG(12, '#200a30', '#08050f', '#ff6a00', `
  <g stroke="#120718" stroke-width="2.4" stroke-linejoin="round">
    <rect x="118" y="112" width="86" height="16" rx="4" fill="#ff6a00"/>
    <rect x="126" y="96" width="80" height="16" rx="4" fill="#ff9f1c"/>
    <rect x="116" y="80" width="82" height="16" rx="4" fill="#ffd166"/>
    <rect x="132" y="64" width="76" height="16" rx="4" fill="#00e0ff"/>
    <rect x="124" y="48" width="78" height="16" rx="4" fill="#b56cff"/>
    <rect x="136" y="32" width="72" height="16" rx="4" fill="#ff4f8b" transform="rotate(-4 172 40)"/>
  </g>
  <g fill="rgba(255,255,255,.35)">
    <rect x="126" y="116" width="30" height="3" rx="1.5"/><rect x="134" y="100" width="30" height="3" rx="1.5"/>
    <rect x="124" y="84" width="30" height="3" rx="1.5"/><rect x="140" y="68" width="30" height="3" rx="1.5"/>
  </g>
  <g stroke="#0a0512" stroke-width="2.4" stroke-linejoin="round">
    <rect x="262" y="8" width="10" height="58" fill="#8a6a2a"/>
    <rect x="196" y="8" width="76" height="10" fill="#b08a3a"/>
  </g>
  <path d="M212 18 L212 44" stroke="#3a2a12" stroke-width="2"/>
  <path d="M204 44 q8 10 16 0" fill="none" stroke="#ffd166" stroke-width="3"/>
  ${artMascot(34, 86, 1, {})}
  <g fill="#ffd166" opacity=".8">
    <circle cx="84" cy="42" r="2"/><circle cx="242" cy="96" r="1.5"/><circle cx="56" cy="130" r="1.6"/>
  </g>
`);

/* 13 — Academia do Hulk */
GAME_ART[13] = artSVG(13, '#2a1206', '#120806', '#ff4b2b', `
  <g stroke="#120806" stroke-width="2.4">
    <rect x="54" y="78" width="212" height="10" rx="5" fill="#c9d4e8"/>
    <g fill="#5c6678">
      <rect x="58" y="56" width="14" height="54" rx="5"/><rect x="74" y="62" width="12" height="42" rx="5"/>
      <rect x="248" y="56" width="14" height="54" rx="5"/><rect x="234" y="62" width="12" height="42" rx="5"/>
    </g>
    <g fill="#ff4b2b">
      <rect x="40" y="52" width="12" height="62" rx="5"/><rect x="268" y="52" width="12" height="62" rx="5"/>
    </g>
  </g>
  <g fill="rgba(255,255,255,.4)">
    <rect x="43" y="56" width="3" height="54" rx="1.5"/><rect x="271" y="56" width="3" height="54" rx="1.5"/>
  </g>
  <g stroke="#ffd166" stroke-width="2.4" fill="none" opacity=".8" stroke-linecap="round">
    <path d="M108 40 q12 -12 24 0"/><path d="M188 40 q12 -12 24 0"/>
  </g>
  <g fill="#ffd166" opacity=".9">
    <path d="M160 18 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z"/>
    <circle cx="92" cy="120" r="2"/><circle cx="228" cy="120" r="1.6"/>
  </g>
  <path d="M0 124 H320" stroke="#3a1a0a" stroke-width="3"/>
  <g fill="rgba(255,255,255,.1)">
    <ellipse cx="160" cy="124" rx="120" ry="8"/>
  </g>
`);

/* 14 — Voo da Gaivota */
GAME_ART[14] = artSVG(14, '#043a4f', '#04141f', '#00e0ff', `
  <circle cx="262" cy="34" r="15" fill="#ffe08a" opacity=".85"/>
  <g fill="#c9efff" opacity=".55">
    <ellipse cx="64" cy="40" rx="26" ry="9"/><ellipse cx="88" cy="34" rx="16" ry="7"/>
    <ellipse cx="236" cy="58" rx="22" ry="8"/>
  </g>
  <g stroke="#0a1a24" stroke-width="2.4" stroke-linejoin="round">
    <rect x="206" y="18" width="26" height="52" rx="5" fill="#1ecb6a"/>
    <rect x="200" y="14" width="38" height="12" rx="5" fill="#38ef7d"/>
    <rect x="206" y="86" width="26" height="46" rx="5" fill="#1ecb6a"/>
    <rect x="200" y="80" width="38" height="12" rx="5" fill="#38ef7d"/>
  </g>
  <g stroke="#0a1a24" stroke-width="2.4" stroke-linejoin="round">
    <ellipse cx="140" cy="70" rx="24" ry="15" fill="#f4f8ff"/>
    <path d="M124 64 q-14 -16 6 -18 q12 0 12 12Z" fill="#dbe7ff"/>
    <path d="M162 66 l16 5 l-16 6Z" fill="#ffb000"/>
  </g>
  <circle cx="150" cy="64" r="2.3" fill="#152030"/>
  <path d="M118 84 q22 8 44 0" fill="none" stroke="#9fe8ff" stroke-width="2" opacity=".5"/>
  <path d="M0 128 q40 -8 80 0 t80 0 t80 0 t80 0 l0 22 -320 0Z" fill="#0a5d75"/>
  <path d="M0 128 q40 -8 80 0 t80 0 t80 0 t80 0" fill="none" stroke="#6fe3ff" stroke-width="2" opacity=".6"/>
  <g fill="#fff" opacity=".7">
    <circle cx="40" cy="96" r="1.4"/><circle cx="96" cy="112" r="1.2"/><circle cx="270" cy="100" r="1.5"/>
  </g>
`);

/* 15 — Memória dos Pets */
GAME_ART[15] = artSVG(15, '#2a1a06', '#0a0812', '#ffd166', `
  <g transform="rotate(-10 70 84)" stroke="#120c06" stroke-width="2.4">
    <rect x="34" y="46" width="64" height="76" rx="9" fill="#fff3d6"/>
    <g fill="#f2a93b"><circle cx="56" cy="74" r="5"/><circle cx="76" cy="74" r="5"/><circle cx="48" cy="86" r="5"/><circle cx="84" cy="86" r="5"/></g>
    <ellipse cx="66" cy="94" rx="13" ry="10" fill="#f2a93b"/>
  </g>
  <g transform="rotate(7 250 84)" stroke="#120c06" stroke-width="2.4">
    <rect x="216" y="46" width="64" height="76" rx="9" fill="#ffe0ea"/>
    <path d="M232 80 l8 -14 l8 14 l14 2 l-11 10 l3 15 l-14 -7 l-14 7 l3 -15 l-11 -10Z" fill="#ff6b9d"/>
  </g>
  <g stroke="#120c06" stroke-width="2.4">
    <rect x="118" y="36" width="84" height="100" rx="11" fill="#fff8e6"/>
    <path d="M140 112 q0 -26 20 -26 q20 0 20 26Z" fill="#ffcf6b"/>
    <circle cx="152" cy="100" r="3" fill="#2a1a10"/><circle cx="168" cy="100" r="3" fill="#2a1a10"/>
    <path d="M158 108 q4 3 8 0" fill="none" stroke="#2a1a10" stroke-width="2"/>
    <path d="M146 60 q14 -18 28 0 q-2 16 -14 16 q-12 0 -14 -16Z" fill="#7cc4ff"/>
    <circle cx="154" cy="64" r="2" fill="#122a3a"/><circle cx="166" cy="64" r="2" fill="#122a3a"/>
  </g>
  <g fill="#ffd166">
    <path d="M60 26 l2.4 6 6 2.4 -6 2.4 -2.4 6 -2.4 -6 -6 -2.4 6 -2.4Z"/>
    <path d="M268 36 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z"/>
  </g>
`);

/* 16 — Pizza Battle */
GAME_ART[16] = artSVG(16, '#2a0906', '#120608', '#ff7a18', `
  <g transform="rotate(-9 214 56)" stroke="#2a1a10" stroke-width="2" opacity=".9">
    <rect x="176" y="18" width="82" height="58" rx="6" fill="#fff8e6"/>
    <g fill="#d8c8a8"><rect x="186" y="28" width="40" height="4" rx="2"/><rect x="186" y="38" width="52" height="3" rx="1.5"/><rect x="186" y="46" width="34" height="3" rx="1.5"/></g>
    <g fill="#f2a93b"><circle cx="192" cy="60" r="5"/><circle cx="206" cy="62" r="5"/><circle cx="220" cy="60" r="5"/></g>
  </g>
  <g stroke="#1a0a08" stroke-width="2.6" stroke-linejoin="round">
    <path d="M104 40 L196 52 L124 138Z" fill="#e8b45c"/>
    <path d="M104 40 L196 52 L124 138Z" fill="none" stroke="#8a5a2b" stroke-width="7" stroke-linejoin="round"/>
    <path d="M96 34 q30 -14 56 -4 q28 10 52 14 q-12 14 -28 10 q-38 -8 -80 -4Z" fill="#e8b45c" stroke="#8a5a2b" stroke-width="7"/>
  </g>
  <g stroke="#5c1a12" stroke-width="1.6">
    <path d="M96 34 q30 -14 56 -4 q28 10 52 14 q-12 14 -28 10 q-38 -8 -80 -4Z" fill="#f3c14e"/>
    <path d="M104 40 L196 52 L124 138Z" fill="#f3c14e"/>
  </g>
  <g stroke="#5c1a12" stroke-width="1.6">
    <circle cx="150" cy="66" r="11" fill="#d84230"/>
    <circle cx="132" cy="96" r="9" fill="#d84230"/>
    <circle cx="158" cy="106" r="8" fill="#d84230"/>
    <circle cx="124" cy="74" r="7" fill="#ffd166"/>
  </g>
  <g fill="#8e2015"><circle cx="147" cy="63" r="2"/><circle cx="154" cy="70" r="2"/><circle cx="130" cy="94" r="1.8"/></g>
  <g fill="#ffb000" opacity=".9">
    <path d="M236 96 q10 -18 24 -10 q-2 18 -18 22 q-6 12 -14 8 q2 -14 8 -20Z"/>
  </g>
  <g fill="#ffd166"><circle cx="250" cy="128" r="2"/><circle cx="74" cy="116" r="1.6"/></g>
`);

/* 17 — Reflexo Escolar */
GAME_ART[17] = artSVG(17, '#0a2410', '#071017', '#56ab2f', `
  <g stroke="#07140a" stroke-width="2.4">
    <path d="M46 58 q-18 4 -14 22 q4 16 20 12 q16 -4 12 -22 q-4 -16 -18 -12Z" fill="#00e0ff"/>
    <path d="M92 96 q-14 12 -2 24 q12 10 22 0 q10 -12 -2 -22 q-8 -8 -18 -2Z" fill="#ff3d8b"/>
    <path d="M250 44 q-16 6 -10 24 q6 16 22 10 q14 -6 8 -22 q-6 -14 -20 -12Z" fill="#ffd166"/>
    <path d="M262 104 q-12 8 -4 20 q8 10 18 2 q10 -10 2 -20 q-8 -8 -16 -2Z" fill="#b6ff3d"/>
  </g>
  <g transform="rotate(-24 160 82)" stroke="#120c06" stroke-width="2.4">
    <rect x="146" y="30" width="12" height="48" rx="5" fill="#c9d4e8"/>
    <rect x="140" y="74" width="24" height="30" rx="4" fill="#8a5a2b"/>
    <rect x="140" y="102" width="24" height="14" rx="3" fill="#ff3d8b"/>
  </g>
  <g stroke="#0a1018" stroke-width="3" fill="none">
    <circle cx="160" cy="78" r="34" stroke="#e8eeff" stroke-opacity=".35"/>
    <circle cx="160" cy="78" r="22" stroke="#00e0ff"/>
  </g>
  <g stroke="#00e0ff" stroke-width="3" stroke-linecap="round">
    <path d="M160 40 L160 60"/><path d="M160 96 L160 116"/><path d="M122 78 L142 78"/><path d="M178 78 L198 78"/>
  </g>
  <circle cx="160" cy="78" r="6" fill="#00e0ff" stroke="#06141a" stroke-width="2"/>
  <g fill="#fff" opacity=".7">
    <circle cx="60" cy="34" r="2"/><circle cx="282" cy="26" r="1.6"/><circle cx="226" cy="130" r="1.8"/>
  </g>
`);

/* 18 — Duelo no Deserto */
GAME_ART[18] = artSVG(18, '#3a1608', '#170a12', '#ff9f1c', `
  <circle cx="232" cy="52" r="26" fill="#ffd166" opacity=".95"/>
  <circle cx="232" cy="52" r="38" fill="#ffd166" opacity=".18"/>
  <path d="M0 110 q60 -26 120 -4 t120 -2 t80 8 l0 38 -320 0Z" fill="#8a3a18"/>
  <path d="M0 126 q70 -18 140 2 t180 -4 l0 26 -320 0Z" fill="#c25a1e"/>
  <g stroke="#2a1206" stroke-width="2.4">
    <rect x="56" y="96" width="8" height="28" fill="#2f7a3a"/>
    <path d="M60 104 q-14 -2 -14 -14 q12 2 14 10Z" fill="#2f7a3a"/>
    <path d="M60 112 q14 -2 14 -14 q-12 2 -14 10Z" fill="#2f7a3a"/>
  </g>
  <g stroke="#12080a" stroke-width="2">
    <rect x="88" y="112" width="18" height="30" rx="3" fill="#2a1a24"/>
    <rect x="94" y="140" width="6" height="8" fill="#2a1a24"/>
    <rect x="82" y="104" width="30" height="5" rx="2" fill="#5c2a3a"/>
    <rect x="102" y="116" width="18" height="5" rx="2" fill="#2a1a24"/>
  </g>
  <g stroke="#12080a" stroke-width="2">
    <rect x="214" y="112" width="18" height="30" rx="3" fill="#2a1a24"/>
    <rect x="220" y="140" width="6" height="8" fill="#2a1a24"/>
    <rect x="208" y="104" width="30" height="5" rx="2" fill="#5c2a3a"/>
    <rect x="200" y="116" width="18" height="5" rx="2" fill="#2a1a24"/>
  </g>
  <path d="M120 118 L204 118" stroke="#ffd166" stroke-width="2.4" stroke-dasharray="7 6" opacity=".9"/>
  <g fill="#ffd166"><circle cx="162" cy="118" r="2.4"/></g>
  <g fill="#ffdc8a" opacity=".8">
    <circle cx="44" cy="34" r="2"/><circle cx="118" cy="24" r="1.5"/><circle cx="288" cy="96" r="1.8"/>
  </g>
`);

/* 19 — Campo Minado */
GAME_ART[19] = artSVG(19, '#180a2c', '#080510', '#8e2de2', `
  <g stroke="#120818" stroke-width="2">
    <g fill="#2a1c48">
      <rect x="42" y="38" width="34" height="24" rx="4"/><rect x="80" y="38" width="34" height="24" rx="4"/>
      <rect x="118" y="38" width="34" height="24" rx="4"/><rect x="156" y="38" width="34" height="24" rx="4"/>
      <rect x="194" y="38" width="34" height="24" rx="4"/><rect x="232" y="38" width="34" height="24" rx="4"/>
      <rect x="42" y="66" width="34" height="24" rx="4"/><rect x="80" y="66" width="34" height="24" rx="4"/>
      <rect x="156" y="66" width="34" height="24" rx="4"/><rect x="194" y="66" width="34" height="24" rx="4"/>
      <rect x="232" y="66" width="34" height="24" rx="4"/>
      <rect x="42" y="94" width="34" height="24" rx="4"/><rect x="80" y="94" width="34" height="24" rx="4"/>
      <rect x="118" y="94" width="34" height="24" rx="4"/><rect x="194" y="94" width="34" height="24" rx="4"/>
      <rect x="232" y="94" width="34" height="24" rx="4"/>
    </g>
    <rect x="118" y="66" width="34" height="24" rx="4" fill="#ff3d5e"/>
    <rect x="156" y="94" width="34" height="24" rx="4" fill="#3a2a5c"/>
  </g>
  <g fill="#ff3d5e" opacity=".18">
    <circle cx="135" cy="78" r="26"/><circle cx="135" cy="78" r="16"/>
  </g>
  <g transform="translate(135 78)" stroke="#120818" stroke-width="2">
    <circle r="9" fill="#1a1022"/>
    <path d="M0 -9 q4 -10 12 -10" fill="none" stroke="#ff9f1c" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="12" cy="-19" r="2" fill="#ffd166"/>
    <circle cx="-3" cy="-3" r="1.6" fill="#6f7a9a"/>
  </g>
  <g stroke="#0a0612" stroke-width="2">
    <g fill="#b6ff3d">
      <rect x="90" y="58" width="4" height="14" rx="1"/><path d="M94 58 l14 4 -14 4Z"/>
      <rect x="206" y="86" width="4" height="14" rx="1"/><path d="M210 86 l14 4 -14 4Z"/>
    </g>
  </g>
  <g fill="#cfd7ff" font-family="Segoe UI, Arial" font-size="10" font-weight="700" text-anchor="middle">
    <text x="59" y="54">1</text><text x="97" y="54">2</text><text x="173" y="82">2</text><text x="249" y="110">1</text>
  </g>
  <g fill="#ffd166" opacity=".7"><circle cx="286" cy="40" r="1.8"/><circle cx="24" cy="120" r="1.4"/></g>
`);

/* 20 — Alunissagem Neon */
GAME_ART[20] = artSVG(20, '#04101f', '#020609', '#00f5a0', `
  <g fill="#dfe8ff">
    <circle cx="36" cy="26" r="1.5"/><circle cx="104" cy="20" r="1.1"/><circle cx="180" cy="28" r="1.4"/>
    <circle cx="266" cy="22" r="1.6"/><circle cx="300" cy="64" r="1.2"/><circle cx="58" cy="70" r="1.3"/>
  </g>
  <circle cx="286" cy="102" r="7" fill="#6d6152" stroke="#1a1410" stroke-width="2"/>
  <circle cx="300" cy="86" r="4" fill="#6d6152" stroke="#1a1410" stroke-width="2"/>
  <path d="M0 122 q60 -18 160 -12 q100 6 160 12 l0 28 -320 0Z" fill="#101827"/>
  <path d="M0 122 q60 -18 160 -12 q100 6 160 12" fill="none" stroke="#00e0ff" stroke-width="2" opacity=".7"/>
  <g stroke="#0a1018" stroke-width="2.4">
    <rect x="132" y="72" width="34" height="20" rx="6" fill="#9fe8ff" opacity=".9"/>
    <path d="M138 92 L128 108 M160 92 L170 108 M146 70 L146 60" stroke="#c9d4e8" stroke-width="4" stroke-linecap="round"/>
    <circle cx="149" cy="60" r="4" fill="#00e0ff"/>
  </g>
  <rect x="138" y="76" width="22" height="8" rx="3" fill="#2f8cff" opacity=".7"/>
  <path d="M142 94 L156 94 L162 118 L136 118Z" fill="url(#gl20)" opacity=".9"/>
  <path d="M140 94 L158 94 L150 120Z" fill="#ffb000" opacity=".9"/>
  <g stroke="#07160f" stroke-width="2.4">
    <rect x="224" y="112" width="54" height="12" rx="5" fill="#0c3a2a"/>
  </g>
  <rect x="230" y="112" width="42" height="4" rx="2" fill="#b6ff3d"/>
  <path d="M251 92 L251 112" fill="none" stroke="#b6ff3d" stroke-width="2" opacity=".25"/>
  <g fill="#ffd166"><circle cx="84" cy="52" r="1.8"/><circle cx="214" cy="38" r="1.4"/></g>
`);

/* 21 — Guardião do Castelo */
GAME_ART[21] = artSVG(21, '#07182c', '#040911', '#ffd166', `
  <circle cx="264" cy="34" r="16" fill="#ffe6b0" opacity=".9"/>
  <circle cx="258" cy="30" r="13" fill="#07182c" opacity=".55"/>
  <g fill="#0b2138" stroke="#050c16" stroke-width="2.4" stroke-linejoin="round">
    <rect x="88" y="62" width="144" height="76"/>
    <rect x="64" y="76" width="34" height="62"/>
    <rect x="222" y="76" width="34" height="62"/>
    <path d="M64 76 L81 52 L98 76Z"/><path d="M222 76 L239 52 L256 76Z"/>
    <g>
      <rect x="88" y="62" width="12" height="12"/><rect x="108" y="62" width="12" height="12"/>
      <rect x="128" y="62" width="12" height="12"/><rect x="148" y="62" width="12" height="12"/>
      <rect x="168" y="62" width="12" height="12"/><rect x="188" y="62" width="12" height="12"/>
      <rect x="208" y="62" width="12" height="12"/>
    </g>
    <path d="M146 138 L146 108 q14 -12 28 0 L174 138Z"/>
  </g>
  <g fill="#ffd166" opacity=".85">
    <rect x="100" y="84" width="10" height="14" rx="2"/><rect x="210" y="84" width="10" height="14" rx="2"/>
    <rect x="70" y="92" width="8" height="10" rx="2"/><rect x="242" y="92" width="8" height="10" rx="2"/>
  </g>
  <g fill="#ff9f1c" stroke="#5c2a06" stroke-width="1.6">
    <ellipse cx="75" cy="66" rx="5" ry="8"/><ellipse cx="245" cy="66" rx="5" ry="8"/>
  </g>
  ${artMascot(228, 40, 0.82, { jacket:'#3a5a8a', jacket2:'#2a4468', shirt:'#c9d4e8', hair:'#2a1a10' })}
  <g stroke="#ffd166" stroke-width="2.2" stroke-linecap="round" opacity=".9">
    <path d="M70 62 L100 54"/><path d="M62 70 L96 64"/>
  </g>
  <g stroke="#08130b" stroke-width="2.2">
    <path d="M18 136 q-2 -20 14 -20 q16 0 14 20Z" fill="#8fce6b"/>
    <path d="M34 140 q-2 -16 11 -16 q13 0 11 16Z" fill="#79b85a"/>
  </g>
  <g fill="#1b2a12"><circle cx="28" cy="126" r="2"/><circle cx="38" cy="126" r="2"/><circle cx="43" cy="132" r="1.8"/><circle cx="51" cy="132" r="1.8"/></g>
  <g fill="#ffd166" opacity=".7"><circle cx="286" cy="112" r="1.8"/><circle cx="52" cy="34" r="1.4"/></g>
`);

/* 22 — Pesca Congelada */
GAME_ART[22] = artSVG(22, '#04303c', '#031018', '#4fd8ff', `
  <rect x="0" y="0" width="320" height="26" fill="#bfeaff" opacity=".95"/>
  <rect x="0" y="20" width="320" height="10" fill="#e8f7ff" opacity=".9"/>
  <ellipse cx="150" cy="24" rx="26" ry="8" fill="#062430" stroke="#0a3a4a" stroke-width="2"/>
  <path d="M150 24 L150 58" stroke="#dff6ff" stroke-width="2"/>
  <g transform="translate(146 58)" stroke="#08141a" stroke-width="2">
    <path d="M4 0 q10 4 0 8 q-10 -4 0 -8Z" fill="#c9d4e8"/>
    <path d="M4 8 L4 14" stroke="#c9d4e8" stroke-width="2.4" stroke-linecap="round"/>
  </g>
  <g stroke="#062029" stroke-width="2.2">
    <g fill="#ff9f1c">
      <path d="M56 90 q20 -12 40 0 q-20 12 -40 0Z"/>
      <path d="M94 90 l14 -8 l0 16Z"/>
      <path d="M232 118 q18 -10 36 0 q-18 10 -36 0Z"/>
      <path d="M230 118 l-13 -7 l0 14Z"/>
    </g>
    <g fill="#ffd166">
      <path d="M150 112 q14 -9 28 0 q-14 9 -28 0Z"/>
      <path d="M178 112 l11 -6 l0 12Z"/>
    </g>
    <g fill="#6fe3ff">
      <path d="M76 60 q14 -9 28 0 q-14 9 -28 0Z"/>
      <path d="M104 60 l11 -6 l0 12Z"/>
    </g>
  </g>
  <g fill="#08141a">
    <circle cx="62" cy="88" r="1.8"/><circle cx="238" cy="116" r="1.8"/><circle cx="156" cy="110" r="1.6"/><circle cx="82" cy="58" r="1.6"/>
  </g>
  <g fill="#c9f6ff" opacity=".75">
    <circle cx="210" cy="72" r="3"/><circle cx="214" cy="60" r="1.8"/><circle cx="112" cy="122" r="2.4"/>
    <circle cx="54" cy="40" r="1.4"/><circle cx="274" cy="52" r="1.6"/>
  </g>
  <g fill="#fff" opacity=".8">
    <path d="M40 14 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z"/>
    <path d="M278 110 l1.8 4.4 4.4 1.8 -4.4 1.8 -1.8 4.4 -1.8 -4.4 -4.4 -1.8 4.4 -1.8Z"/>
  </g>
  <path d="M0 138 q40 -8 80 0 t80 0 t80 0 t80 0 l0 12 -320 0Z" fill="#062430" opacity=".8"/>
`);

/* 23 — Ritmo Neon */
GAME_ART[23] = artSVG(23, '#1a0632', '#08040f', '#ff3d8b', `
  <g>
    <path d="M126 150 L142 62 L178 62 L194 150Z" fill="#160a2a" stroke="#2a0f44" stroke-width="2"/>
    <path d="M126 150 L142 62 L178 62 L194 150Z" fill="none" stroke="#ff3d8b" stroke-width="2" opacity=".7"/>
    <path d="M142 62 L178 62" stroke="#00e0ff" stroke-width="3"/>
  </g>
  <g stroke-linecap="round">
    <path d="M150 62 L144 150" stroke="#00e0ff" stroke-width="2" opacity=".7"/>
    <path d="M160 62 L160 150" stroke="#b56cff" stroke-width="2" opacity=".6"/>
    <path d="M170 62 L176 150" stroke="#b6ff3d" stroke-width="2" opacity=".7"/>
  </g>
  <g stroke="#08040f" stroke-width="2">
    <rect x="146" y="74" width="10" height="16" rx="3" fill="#ff3d8b"/>
    <rect x="164" y="94" width="10" height="16" rx="3" fill="#00e0ff"/>
    <rect x="154" y="112" width="10" height="16" rx="3" fill="#b6ff3d"/>
    <rect x="139" y="124" width="10" height="16" rx="3" fill="#ffd166"/>
  </g>
  <path d="M126 138 L194 138" stroke="#ff3d8b" stroke-width="3" opacity=".85"/>
  <g fill="#ff3d8b" opacity=".25"><rect x="126" y="138" width="68" height="6" rx="3"/></g>
  <g fill="#8b5cff" opacity=".8">
    <rect x="42" y="92" width="8" height="34" rx="3"/><rect x="56" y="72" width="8" height="54" rx="3"/>
    <rect x="70" y="86" width="8" height="40" rx="3"/><rect x="84" y="60" width="8" height="66" rx="3"/>
  </g>
  <g fill="#00e0ff" opacity=".8">
    <rect x="228" y="68" width="8" height="58" rx="3"/><rect x="242" y="88" width="8" height="38" rx="3"/>
    <rect x="256" y="58" width="8" height="68" rx="3"/><rect x="270" y="78" width="8" height="48" rx="3"/>
  </g>
  <g fill="#ffd166">
    <path d="M104 36 l2.6 6.6 6.6 2.6 -6.6 2.6 -2.6 6.6 -2.6 -6.6 -6.6 -2.6 6.6 -2.6Z"/>
    <path d="M216 30 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z"/>
  </g>
`);

/* 24 — Blocos do Tião */
GAME_ART[24] = artSVG(24, '#04122a', '#070412', '#00e0ff', `
  <g opacity=".35" stroke="#3a5a9a" stroke-width="1">
    <path d="M20 34 H300"/><path d="M20 62 H300"/><path d="M20 90 H300"/><path d="M20 118 H300"/>
    <path d="M80 20 V142"/><path d="M140 20 V142"/><path d="M200 20 V142"/><path d="M260 20 V142"/>
  </g>
  <g stroke="#050b18" stroke-width="2">
    <rect x="36" y="104" width="34" height="34" rx="5" fill="#00e0ff"/>
    <rect x="70" y="104" width="34" height="34" rx="5" fill="#ffd166"/>
    <rect x="104" y="104" width="34" height="34" rx="5" fill="#ff3d5e"/>
    <rect x="104" y="70" width="34" height="34" rx="5" fill="#b6ff3d"/>
    <rect x="138" y="104" width="34" height="34" rx="5" fill="#4f7cff"/>
    <rect x="172" y="104" width="34" height="34" rx="5" fill="#b48cff"/>
    <rect x="172" y="70" width="34" height="34" rx="5" fill="#ff9f3b"/>
    <rect x="206" y="104" width="34" height="34" rx="5" fill="#00e0ff"/>
    <rect x="240" y="104" width="34" height="34" rx="5" fill="#ffd166"/>
  </g>
  <g stroke="#050b18" stroke-width="2">
    <rect x="138" y="36" width="30" height="30" rx="5" fill="#b48cff"/>
    <rect x="168" y="36" width="30" height="30" rx="5" fill="#b48cff"/>
    <rect x="198" y="36" width="30" height="30" rx="5" fill="#b48cff"/>
    <rect x="168" y="6" width="30" height="30" rx="5" fill="#b48cff"/>
  </g>
  <g fill="rgba(255,255,255,.3)">
    <rect x="40" y="108" width="26" height="4" rx="2"/><rect x="74" y="108" width="26" height="4" rx="2"/>
    <rect x="142" y="40" width="22" height="4" rx="2"/><rect x="172" y="10" width="22" height="4" rx="2"/>
  </g>
  ${artMascot(248, 18, 0.92, {})}
  <g fill="#ffd166" opacity=".9">
    <path d="M52 54 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z"/>
    <path d="M276 78 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6Z"/>
  </g>
`);

/* 25 — Foguete de Barra */
GAME_ART[25] = artSVG(25, '#060a20', '#180a1e', '#7c5cff', `
  <g fill="#dff4ff" opacity=".85">
    <circle cx="44" cy="30" r="1.6"/><circle cx="94" cy="18" r="1.2"/><circle cx="148" cy="34" r="1.8"/>
    <circle cx="236" cy="26" r="1.4"/><circle cx="286" cy="54" r="1.7"/><circle cx="66" cy="112" r="1.5"/>
    <circle cx="206" cy="128" r="1.4"/><circle cx="268" cy="96" r="1.2"/>
  </g>
  <path d="M0 18 Q60 34 118 16 T228 22 T320 10 L320 0 L0 0Z" fill="#2a1b4a"/>
  <path d="M0 138 Q54 120 112 138 T228 128 T320 142 L320 150 L0 150Z" fill="#2a1b4a"/>
  <g stroke-linecap="round">
    <path d="M0 18 Q60 34 118 16 T228 22 T320 10" fill="none" stroke="#7c5cff" stroke-width="2.4" opacity=".8"/>
    <path d="M0 138 Q54 120 112 138 T228 128 T320 142" fill="none" stroke="#00e0ff" stroke-width="2.4" opacity=".75"/>
  </g>
  <g stroke="#08101f" stroke-width="2.4" stroke-linejoin="round">
    <path d="M132 86 Q122 64 146 52 Q170 64 160 86 Q146 96 132 86Z" fill="#e8ecff"/>
    <path d="M132 82 L114 96 L130 96Z" fill="#00e0ff"/>
    <path d="M160 82 L178 96 L162 96Z" fill="#00e0ff"/>
    <path d="M138 88 Q146 96 154 88 L152 102 L140 102Z" fill="#7c5cff"/>
  </g>
  <circle cx="146" cy="68" r="8" fill="#7c5cff"/>
  <circle cx="143" cy="65" r="2.4" fill="#dff4ff" opacity=".8"/>
  <g fill="#ffb000">
    <path d="M140 102 L146 122 L152 102Z"/>
    <path d="M143 102 L146 114 L149 102Z" fill="#fff3b0"/>
  </g>
  <g stroke="#0a0614" stroke-width="2">
    <path d="M228 84 l10 -10 l10 10 l-10 10Z" fill="#5a5f78"/>
    <circle cx="238" cy="84" r="3.4" fill="#ff4f5e"/>
    <path d="M64 72 l9 -9 l9 9 l-9 9Z" fill="#5a5f78"/>
    <circle cx="73" cy="72" r="3" fill="#ff4f5e"/>
  </g>
  <g fill="#ffd166">
    <path d="M200 44 l2.8 7 7 2.8 -7 2.8 -2.8 7 -2.8 -7 -7 -2.8 7 -2.8Z"/>
    <path d="M106 44 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z"/>
  </g>
  <g opacity=".55" fill="#b6ff3d">
    <rect x="190" y="112" width="46" height="7" rx="3.5"/>
  </g>
  <text x="196" y="127" font-family="Segoe UI, Arial" font-size="9" font-weight="700" fill="#b6ff3d" opacity=".9">ESPAÇO</text>
`);

/* 26 — Braço de Ferro */
GAME_ART[26] = artSVG(26, '#2a0a04', '#120406', '#ff9f3b', `
  <g opacity=".25" fill="#ffe9a8">
    <rect x="30" y="0" width="18" height="150"/>
    <rect x="140" y="0" width="20" height="150"/>
    <rect x="250" y="0" width="16" height="150"/>
  </g>
  <g stroke="#180808" stroke-width="2.4" stroke-linejoin="round">
    <path d="M54 124 L120 96 L150 100 L150 124 Z" fill="#6b4a22"/>
    <rect x="54" y="120" width="214" height="10" rx="4" fill="#8a5a2b"/>
  </g>
  <g stroke-linecap="round">
    <path d="M88 108 Q120 82 156 84" fill="none" stroke="#d99962" stroke-width="20"/>
    <path d="M88 108 Q120 82 156 84" fill="none" stroke="#f0bd85" stroke-width="14"/>
    <path d="M226 108 Q196 80 162 84" fill="none" stroke="#b07a4a" stroke-width="20"/>
    <path d="M226 108 Q196 80 162 84" fill="none" stroke="#d99962" stroke-width="14"/>
  </g>
  <circle cx="158" cy="84" r="15" fill="#f0bd85" stroke="#2a140c" stroke-width="2"/>
  <circle cx="158" cy="84" r="9" fill="#d99962"/>
  <g stroke="#1a0e08" stroke-width="2">
    <path d="M226 108 L250 118 L252 78 L232 66Z" fill="#6b3a24"/>
    <rect x="234" y="46" width="18" height="22" rx="5" fill="#8a4a2e"/>
    <rect x="238" y="52" width="4" height="3" fill="#ffb000"/>
    <rect x="246" y="52" width="4" height="3" fill="#ffb000"/>
  </g>
  ${artMascot(70, 30, 1.15, {})}
  <g fill="#ffd166" stroke="#6b4a00" stroke-width="1.4">
    <path d="M262 20 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z"/>
  </g>
  <text x="238" y="142" font-family="Segoe UI, Arial" font-size="10" font-weight="700" fill="#ffd166">CAMPEÃO</text>
`);

/* 27 — Downhill do Tião */
GAME_ART[27] = artSVG(27, '#2b1055', '#f2994a', '#ffd166', `
  <circle cx="252" cy="38" r="26" fill="#ffe9a8" opacity=".75"/>
  <path d="M-10 118 Q60 76 130 104 T250 92 T330 112 L330 150 L-10 150Z" fill="#3a2050" opacity=".8"/>
  <path d="M-10 132 Q70 104 150 126 T330 118 L330 150 L-10 150Z" fill="#20142c"/>
  <path d="M-10 132 Q70 104 150 126 T330 118" fill="none" stroke="#c98a54" stroke-width="4"/>
  <g stroke="#0a0c14" stroke-width="2.4" stroke-linejoin="round">
    <circle cx="176" cy="122" r="16" fill="none"/>
    <circle cx="218" cy="122" r="16" fill="none"/>
    <path d="M176 122 L190 96 L218 122 M190 96 L204 104 L218 122 M204 104 L198 90" fill="none" stroke="#ff7b00" stroke-width="3"/>
    <path d="M198 90 L214 86" fill="none" stroke="#c9d4e8" stroke-width="2.4"/>
  </g>
  ${artMascot(186, 34, 1.05, {})}
  <g fill="#ffd166" stroke="#6b4a00" stroke-width="1.2">
    <circle cx="58" cy="108" r="6"/><circle cx="96" cy="120" r="5"/><circle cx="284" cy="108" r="6"/>
  </g>
  <g fill="#6b7280" stroke="#141420" stroke-width="2">
    <path d="M64 128 l8 -18 l12 4 l8 14Z"/>
    <path d="M268 130 l6 -14 l12 3 l6 11Z"/>
  </g>
  <text x="24" y="34" font-family="Segoe UI, Arial" font-size="11" font-weight="700" fill="#ffe9a8">DOWNHILL</text>
`);

GAME_ART[28] = artSVG(28, '#0d2a18', '#04100a', '#b6ff3d', `
  <g opacity=".55">
    <path d="M-10 62 H150 V96 H-10Z" fill="#2f6b34"/>
    <path d="M150 62 H270 V96 H150Z" fill="#3a7d3c"/>
    <path d="M-10 96 H88 V130 H-10Z" fill="#3a7d3c"/>
    <path d="M88 96 H210 V130 H88Z" fill="#2f6b34"/>
    <path d="M210 96 H330 V130 H210Z" fill="#3a7d3c"/>
  </g>
  <path d="M-10 112 H120 V96 H210 V112 H330 V128 H210 V112 H120 V128 H-10Z" fill="#6b4d2e" opacity=".9"/>
  <path d="M-10 112 H120 V96 H210 V112 H330" fill="none" stroke="#c98a54" stroke-width="2.5" opacity=".7"/>
  <g fill="#8f9ab5" stroke="#141420" stroke-width="2">
    <rect x="46" y="44" width="24" height="20"/>
    <rect x="42" y="40" width="32" height="6"/>
    <rect x="40" y="60" width="36" height="8"/>
    <rect x="112" y="30" width="22" height="26"/>
    <rect x="108" y="26" width="30" height="6"/>
    <rect x="108" y="52" width="30" height="8"/>
    <rect x="238" y="36" width="24" height="22"/>
    <rect x="234" y="32" width="32" height="6"/>
    <rect x="234" y="54" width="32" height="8"/>
  </g>
  <g stroke="#141420" stroke-width="2">
    <rect x="52" y="50" width="12" height="8" fill="#b6ff3d"/>
    <rect x="118" y="36" width="10" height="10" fill="#7fd8ff"/>
    <rect x="244" y="42" width="12" height="8" fill="#ff4f8b"/>
  </g>
  <g stroke="#0a1208" stroke-width="2">
    <rect x="146" y="78" width="14" height="16" fill="#7fdc4f"/>
    <rect x="142" y="74" width="22" height="6" fill="#4f9e2e"/>
    <rect x="190" y="84" width="12" height="12" fill="#d9a05b"/>
    <rect x="186" y="80" width="20" height="6" fill="#8a5a22"/>
    <rect x="284" y="76" width="18" height="20" fill="#8a2a3a"/>
    <rect x="280" y="72" width="26" height="6" fill="#c92a3a"/>
  </g>
  <g fill="#ff4f5e">
    <rect x="149" y="83" width="3" height="3"/><rect x="154" y="83" width="3" height="3"/>
    <rect x="193" y="88" width="3" height="3"/>
    <rect x="289" y="82" width="4" height="4"/><rect x="295" y="82" width="4" height="4"/>
  </g>
  <g fill="#ffd166" stroke="#6b4a00" stroke-width="1.2">
    <circle cx="80" cy="88" r="4"/><circle cx="222" cy="74" r="4"/><circle cx="176" cy="60" r="3"/>
  </g>
  <g transform="translate(258 66)" stroke="#141420" stroke-width="2">
    <rect x="-12" y="0" width="24" height="16" fill="#59627f"/>
    <rect x="-8" y="-8" width="6" height="8" fill="#8f9ab5"/>
    <rect x="2" y="-8" width="6" height="8" fill="#8f9ab5"/>
    <rect x="-3" y="6" width="6" height="10" fill="#2f3750"/>
    <rect x="5" y="-18" width="2" height="10" fill="#ff4f5e"/>
  </g>
  <text x="24" y="34" font-family="Segoe UI, Arial" font-size="11" font-weight="700" fill="#e8ffc0">TORRE DO TIÃO</text>
`);

/* 29 — Bolhas do Tião */
GAME_ART[29] = artSVG(29, '#07313d', '#0f7a8c', '#8ff3ff', `
  <circle cx="262" cy="34" r="56" fill="#4fe3e0" opacity=".16"/>
  <g stroke="#06161c" stroke-width="2.2">
    <circle cx="58" cy="30" r="14" fill="#ff4f6d"/><circle cx="88" cy="22" r="14" fill="#4fa8ff"/>
    <circle cx="118" cy="30" r="14" fill="#58e06b"/><circle cx="148" cy="22" r="14" fill="#ffd166"/>
    <circle cx="178" cy="30" r="14" fill="#b48cff"/><circle cx="208" cy="22" r="14" fill="#4fe3e0"/>
    <circle cx="238" cy="30" r="14" fill="#ff4f6d"/><circle cx="268" cy="22" r="14" fill="#ffd166"/>
    <circle cx="298" cy="30" r="14" fill="#4fa8ff"/>
    <circle cx="73" cy="56" r="14" fill="#58e06b"/><circle cx="103" cy="58" r="14" fill="#ff4f6d"/>
    <circle cx="133" cy="56" r="14" fill="#4fe3e0"/><circle cx="163" cy="58" r="14" fill="#b48cff"/>
    <circle cx="193" cy="56" r="14" fill="#ffd166"/><circle cx="223" cy="58" r="14" fill="#4fa8ff"/>
    <circle cx="253" cy="56" r="14" fill="#58e06b"/><circle cx="283" cy="58" r="14" fill="#ff4f6d"/>
  </g>
  <g fill="rgba(255,255,255,.6)" stroke="none">
    <circle cx="54" cy="25" r="3.4"/><circle cx="84" cy="17" r="3.4"/><circle cx="114" cy="25" r="3.4"/>
    <circle cx="144" cy="17" r="3.4"/><circle cx="174" cy="25" r="3.4"/><circle cx="204" cy="17" r="3.4"/>
    <circle cx="234" cy="25" r="3.4"/><circle cx="264" cy="17" r="3.4"/><circle cx="294" cy="25" r="3.4"/>
  </g>
  <g transform="translate(150 128)">
    <rect x="-34" y="-6" width="68" height="16" rx="8" fill="#3f5b6b" stroke="#06161c" stroke-width="2.4"/>
    <circle cx="-22" cy="12" r="7" fill="#12222c" stroke="#06161c" stroke-width="2"/>
    <circle cx="22" cy="12" r="7" fill="#12222c" stroke="#06161c" stroke-width="2"/>
    <rect x="18" y="-26" width="38" height="13" rx="6" fill="#7d96a8" stroke="#06161c" stroke-width="2.2" transform="rotate(-28 18 -10)"/>
    <circle cx="10" cy="-30" r="17" fill="#ff4f6d" stroke="#06161c" stroke-width="2.4"/>
    <ellipse cx="4" cy="-36" rx="5" ry="3.4" fill="rgba(255,255,255,.65)" stroke="none"/>
  </g>
  <g fill="#ffe9a8">
    <path d="M206 100 l3 6 l6 1 l-4.6 4.4 l1.2 6.4 l-5.6 -3 l-5.6 3 l1.2 -6.4 l-4.6 -4.4 l6 -1Z" stroke="#6b4a00" stroke-width="1.2"/>
  </g>
  <text x="24" y="140" font-family="Segoe UI, Arial" font-size="11" font-weight="700" fill="#c8fffe">BOLHAS DO TIÃO</text>
`);

/* 30 — Golfe do Tião */
GAME_ART[30] = artSVG(30, '#123a22', '#2f8f4e', '#c8ff9a', `
  <circle cx="256" cy="30" r="46" fill="#ffe9a8" opacity=".45"/>
  <path d="M-10 96 Q80 76 160 92 T330 84 L330 150 L-10 150Z" fill="#22663a"/>
  <path d="M-10 112 Q90 96 190 110 T330 104 L330 150 L-10 150Z" fill="#1a5230"/>
  <path d="M-10 132 Q110 120 220 130 T330 126 L330 150 L-10 150Z" fill="#154327"/>
  <g stroke="#0b2414" stroke-width="2">
    <ellipse cx="64" cy="88" rx="46" ry="15" fill="#d9b26a"/>
    <ellipse cx="268" cy="106" rx="44" ry="14" fill="#2b8fc4"/>
  </g>
  <g fill="rgba(255,255,255,.35)">
    <path d="M236 102 q10 -4 20 0 M250 108 q12 -4 24 0" fill="none" stroke="#bff3ff" stroke-width="1.6"/>
  </g>
  <g transform="translate(226 44)">
    <rect x="-2" y="0" width="3.4" height="62" fill="#e8eef7" stroke="#0b141c" stroke-width="1.4"/>
    <path d="M2 2 L34 10 L2 22Z" fill="#ff4f6d" stroke="#0b141c" stroke-width="1.8"/>
    <ellipse cx="0" cy="64" rx="12" ry="4.5" fill="#07140c" stroke="#0b141c" stroke-width="1.6"/>
    <circle cx="0" cy="-2" r="3" fill="#ffe9a8" stroke="#0b141c" stroke-width="1.2"/>
  </g>
  <circle cx="168" cy="112" r="7" fill="#f7fbff" stroke="#15202a" stroke-width="2"/>
  <path d="M130 116 Q148 112 160 112" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2" stroke-dasharray="3 4"/>
  ${artMascot(36, 62, 1.0, {cap:'#ff4f6d'})}
  <g transform="translate(88 118) rotate(-18)" stroke="#0b141c" stroke-width="2" stroke-linejoin="round">
    <rect x="-10" y="-4" width="26" height="9" rx="3" fill="#7d96a8"/>
    <rect x="14" y="-7" width="10" height="14" rx="2" fill="#c9d4e0"/>
  </g>
  <text x="24" y="40" font-family="Segoe UI, Arial" font-size="11" font-weight="700" fill="#e8ffc0">GOLFE DO TIÃO</text>
`);

/* 31 — Cripta do Tião */
GAME_ART[31] = artSVG(31, '#1c0e3d', '#5c1a33', '#ff9f43', `
  <path d="M58 150 L58 82 Q150 6 242 82 L242 150Z" fill="#150a2b" stroke="#3d2468" stroke-width="4"/>
  <path d="M86 150 L86 92 Q150 40 214 92 L214 150Z" fill="#0b0617" stroke="#281548" stroke-width="3"/>
  <path d="M112 150 L112 108 Q150 80 188 108 L188 150Z" fill="#1d0f3a"/>
  <g stroke="#a67bff" stroke-width="2" fill="none" opacity=".55">
    <circle cx="150" cy="156" r="44" stroke-dasharray="6 6"/>
    <path d="M150 128 L160 152 L138 152 Z"/>
  </g>
  <g fill="#ffd166">
    <circle cx="136" cy="108" r="4"/><circle cx="164" cy="108" r="4"/>
  </g>
  <g fill="#ff9f43" opacity=".85">
    <path d="M60 78 q-6 -10 2 -16 q2 8 8 10 q-2 6 -10 6Z"/>
    <path d="M240 78 q6 -10 -2 -16 q-2 8 -8 10 q2 6 10 6Z"/>
  </g>
  <circle cx="150" cy="150" r="66" fill="url(#gl31)" opacity=".5"/>
  ${artMascot(118, 78, 1.0, {cap:null})}
  <g transform="translate(286 92) rotate(14)" stroke="#0b0617" stroke-width="2">
    <rect x="-22" y="-30" width="44" height="62" rx="6" fill="#142b50"/>
    <rect x="-22" y="-30" width="44" height="62" rx="6" fill="none" stroke="#4fb8ff" stroke-width="2.2"/>
    <path d="M-12 -12 l5 6 l6 -8 l9 10 l-4 6 l-6 -2 l-6 8 l-6 -4Z" fill="#ffe08a" stroke="none"/>
    <rect x="-10" y="16" width="20" height="4" rx="2" fill="#4fb8ff" stroke="none"/>
  </g>
  <g transform="translate(252 116) rotate(-8)" stroke="#0b0617" stroke-width="2">
    <rect x="-22" y="-30" width="44" height="62" rx="6" fill="#3b1f5c"/>
    <rect x="-22" y="-30" width="44" height="62" rx="6" fill="none" stroke="#ffb347" stroke-width="2.2"/>
    <path d="M-11 12 l4 -22 l7 12 l7 -12 l4 22Z" fill="#ffd166" stroke="none"/>
    <rect x="-10" y="19" width="20" height="4" rx="2" fill="#ffb347" stroke="none"/>
  </g>
  <g transform="translate(300 128) rotate(34)" stroke="#0b0617" stroke-width="2" opacity=".9">
    <rect x="-20" y="-28" width="40" height="56" rx="6" fill="#201c3a"/>
    <rect x="-20" y="-28" width="40" height="56" rx="6" fill="none" stroke="#b3c0d6" stroke-width="2.2"/>
    <circle cx="0" cy="-4" r="9" fill="none" stroke="#b3c0d6" stroke-width="2.4"/>
  </g>
  <g transform="translate(44 128)">
    <ellipse cx="0" cy="6" rx="18" ry="11" fill="#7bd66b" stroke="#0e1f10" stroke-width="2"/>
    <circle cx="-6" cy="2" r="2.2" fill="#14301a" stroke="none"/><circle cx="6" cy="2" r="2.2" fill="#14301a" stroke="none"/>
  </g>
  <g transform="translate(230 56)" stroke="#1e1038" stroke-width="1.8">
    <path d="M0 2 Q-12 -8 -20 0 Q-10 2 -4 8Z" fill="#7c56c9"/>
    <path d="M0 2 Q12 -8 20 0 Q10 2 4 8Z" fill="#7c56c9"/>
    <ellipse cx="0" cy="4" rx="5" ry="7" fill="#b58cff"/>
  </g>
  <text x="24" y="26" font-family="Segoe UI, Arial" font-size="11" font-weight="700" fill="#ffe9a8">CRIPTA DO TIÃO</text>
`);

/* 32 — Travessia do Tião */
GAME_ART[32] = artSVG(32, '#0b3b5a', '#123f26', '#8affd0', `
  <g opacity=".85">
    <rect x="0" y="34" width="320" height="46" fill="#0a1220"/>
    <g fill="#1c3348">
      <rect x="14" y="44" width="26" height="36"/><rect x="46" y="54" width="20" height="26"/>
      <rect x="74" y="38" width="30" height="42"/><rect x="112" y="50" width="22" height="30"/>
      <rect x="182" y="42" width="28" height="38"/><rect x="216" y="52" width="24" height="28"/>
      <rect x="250" y="36" width="34" height="44"/>
    </g>
    <g fill="#ffd166" opacity=".85">
      <rect x="20" y="50" width="4" height="5"/><rect x="30" y="50" width="4" height="5"/>
      <rect x="82" y="46" width="4" height="5"/><rect x="92" y="56" width="4" height="5"/>
      <rect x="256" y="44" width="4" height="5"/><rect x="268" y="54" width="4" height="5"/>
      <rect x="190" y="50" width="4" height="5"/>
    </g>
    <circle cx="288" cy="22" r="12" fill="#ffe9a8"/>
  </g>
  <rect x="0" y="78" width="320" height="30" fill="#0e6f8f"/>
  <g fill="none" stroke="#8fe6ff" stroke-width="1.4" opacity=".45">
    <path d="M4 86 q12 -4 24 0 t24 0 t24 0 t24 0"/>
    <path d="M120 98 q12 -4 24 0 t24 0 t24 0 t24 0"/>
  </g>
  <g transform="translate(150 86)">
    <rect x="-34" y="-7" width="68" height="15" rx="7" fill="#8a5a2e" stroke="#2e1808" stroke-width="2"/>
    <ellipse cx="0" cy="9" rx="30" ry="3" fill="rgba(0,0,0,.3)" stroke="none"/>
    <path d="M-22 -2 h10 M-4 -2 h8 M14 -2 h10" stroke="#4e2c12" stroke-width="1.6"/>
  </g>
  <rect x="0" y="108" width="320" height="20" fill="#262b36"/>
  <g stroke="#dbe4f0" stroke-width="1.6" stroke-dasharray="10 8" opacity=".6">
    <path d="M0 118 H320"/>
  </g>
  <g transform="translate(36 120)">
    <rect x="0" y="-11" width="56" height="16" rx="6" fill="#ff4f6d" stroke="#0b1018" stroke-width="2"/>
    <rect x="14" y="-17" width="28" height="9" rx="4" fill="#a3122f" stroke="#0b1018" stroke-width="2"/>
    <rect x="18" y="-15" width="9" height="5" fill="#bfe9ff"/><rect x="30" y="-15" width="9" height="5" fill="#bfe9ff"/>
    <circle cx="12" cy="6" r="5" fill="#0c0f16"/><circle cx="44" cy="6" r="5" fill="#0c0f16"/>
    <circle cx="55" cy="-3" r="2.6" fill="#fff3a8"/>
  </g>
  <g transform="translate(206 130)">
    <rect x="0" y="-12" width="78" height="17" rx="6" fill="#ffd166" stroke="#0b1018" stroke-width="2"/>
    <rect x="6" y="-16" width="48" height="14" rx="4" fill="#b57a12" stroke="#0b1018" stroke-width="2"/>
    <rect x="58" y="-16" width="16" height="17" rx="5" fill="#ffd166" stroke="#0b1018" stroke-width="2"/>
    <rect x="62" y="-13" width="8" height="6" fill="#bfe9ff"/>
    <circle cx="14" cy="6" r="5.5" fill="#0c0f16"/><circle cx="62" cy="6" r="5.5" fill="#0c0f16"/>
    <circle cx="3" cy="-3" r="2.6" fill="#fff3a8"/>
  </g>
  <g transform="translate(112 54)">
    <ellipse cx="0" cy="16" rx="22" ry="7" fill="#c8ffb0" stroke="#0b2a16" stroke-width="2"/>
    <ellipse cx="0" cy="16" rx="15" ry="4" fill="#2f7d2c"/>
    <circle cx="0" cy="2" r="15" fill="#57c84d" stroke="#1d5a22" stroke-width="2.2"/>
    <circle cx="-6" cy="-6" r="5" fill="#f4fff0" stroke="#1d5a22" stroke-width="1.5"/>
    <circle cx="6" cy="-6" r="5" fill="#f4fff0" stroke="#1d5a22" stroke-width="1.5"/>
    <circle cx="-5" cy="-6" r="2.2" fill="#14201a"/><circle cx="7" cy="-6" r="2.2" fill="#14201a"/>
    <path d="M-8 -10 Q0 -22 8 -10Z" fill="#f2901e" stroke="#7a3d06" stroke-width="1.6"/>
    <rect x="2" y="-12" width="13" height="4" rx="2" fill="#d9770f" stroke="#7a3d06" stroke-width="1.3"/>
    <path d="M-5 5 Q0 10 5 5" fill="none" stroke="#1d4a20" stroke-width="1.8" stroke-linecap="round"/>
  </g>
  <g fill="#ffe066">
    <path d="M196 124 l2.4 5 l5 .7 l-3.8 3.6 l1 5.2 l-4.6 -2.5 l-4.6 2.5 l1 -5.2 l-3.8 -3.6 l5 -.7Z"/>
  </g>
  <text x="24" y="26" font-family="Segoe UI, Arial" font-size="11" font-weight="700" fill="#d8fff2">TRAVESSIA DO TIÃO</text>
`);

/* 33 — Ninja da Fruta */
GAME_ART[33] = artSVG(33, '#1a0f2e', '#3a1430', '#ff6b8a', `
  <circle cx="72" cy="54" r="30" fill="#ffe9a8" opacity=".9"/>
  <circle cx="84" cy="48" r="27" fill="#1d1134"/>
  <g fill="#dfe8ff" opacity=".7">
    <circle cx="150" cy="22" r="1.6"/><circle cx="196" cy="38" r="1.2"/><circle cx="120" cy="42" r="1.2"/>
    <circle cx="260" cy="24" r="1.6"/><circle cx="286" cy="60" r="1.2"/><circle cx="36" cy="24" r="1.3"/>
  </g>
  <g stroke="#1d4a2c" stroke-width="6" fill="none">
    <path d="M18 150 Q24 80 16 10"/><path d="M304 150 Q296 76 306 6"/>
  </g>
  <g stroke="#ff6b6b" stroke-width="1.4" fill="none" opacity=".7">
    <path d="M150 0 V18"/><path d="M196 0 V14"/>
  </g>
  <g transform="translate(150 26)">
    <rect x="-12" y="-14" width="24" height="28" rx="10" fill="#ff6b6b" stroke="#2a0b13" stroke-width="2"/>
    <path d="M-9 -4 H9 M-9 5 H9" stroke="rgba(40,10,20,.5)" stroke-width="1.4"/>
    <path d="M0 14 V20" stroke="#ffd166" stroke-width="2.4"/>
  </g>
  <g transform="translate(150 96) rotate(-24)">
    <path d="M-44 0 A44 44 0 0 1 44 0 Z" fill="#2f9e44" stroke="#123f20" stroke-width="2.6"/>
    <path d="M-35 0 A35 35 0 0 1 35 0 Z" fill="#ff5f78"/>
    <g fill="#2b1a12">
      <ellipse cx="-18" cy="-12" rx="2.6" ry="4.4" transform="rotate(-24 -18 -12)"/>
      <ellipse cx="-2" cy="-20" rx="2.6" ry="4.4"/>
      <ellipse cx="15" cy="-13" rx="2.6" ry="4.4" transform="rotate(24 15 -13)"/>
    </g>
  </g>
  <g transform="translate(232 72) rotate(28)">
    <path d="M-30 0 A30 30 0 0 1 30 0 Z" fill="#ff8c1a" stroke="#8a4400" stroke-width="2.4"/>
    <path d="M-23 0 A23 23 0 0 1 23 0 Z" fill="#ffb347"/>
    <path d="M0 0 V-21 M-14 -8 L-4 -19 M14 -8 L4 -19" stroke="rgba(255,255,255,.65)" stroke-width="1.6"/>
  </g>
  <g transform="translate(82 104) rotate(-36)">
    <circle cx="0" cy="0" r="22" fill="#2f9e44" stroke="#134f22" stroke-width="2.4"/>
    <path d="M-14 -16 Q0 -2 -44 0 M-2 -21 Q2 -4 -24 6 M10 -20 Q6 -2 0 18 M18 -10 Q8 0 30 8" fill="none" stroke="#175a28" stroke-width="3" opacity=".8"/>
    <ellipse cx="-8" cy="-10" rx="6" ry="3.6" fill="rgba(255,255,255,.45)" transform="rotate(-32 -8 -10)"/>
  </g>
  <g transform="translate(196 116) rotate(14)">
    <circle cx="0" cy="0" r="16" fill="#7a5230" stroke="#3b2412" stroke-width="2.2"/>
    <circle cx="0" cy="0" r="11" fill="#8bd450"/>
    <circle cx="0" cy="0" r="4" fill="#f2ffe0"/>
    <g fill="#20301a"><circle cx="0" cy="-7" r="1.2"/><circle cx="6" cy="-3" r="1.2"/><circle cx="4" cy="5" r="1.2"/><circle cx="-4" cy="5" r="1.2"/><circle cx="-6" cy="-3" r="1.2"/></g>
  </g>
  <circle cx="272" cy="108" r="19" fill="#ffd75e" opacity=".22"/>
  <path d="M272 92 l5 10 l11 1.6 l-8 7.8 l2 11 l-10 -5.4 l-10 5.4 l2 -11 l-8 -7.8 l11 -1.6Z" fill="#ffd75e" stroke="#8a6208" stroke-width="2"/>
  <circle cx="268" cy="102" r="3" fill="#fff8c8"/>
  <g transform="translate(150 128)">
    <rect x="-34" y="-4" width="68" height="14" rx="5" fill="#3d2414" stroke="#150b06" stroke-width="2.2"/>
    <rect x="-34" y="-7" width="68" height="5" rx="2.5" fill="#7a4d2a"/>
  </g>
  ${artMascot(22, 76, 1.0, {cap:'#ff4f6d'})}
  <g fill="none" stroke="#7ff3ff" stroke-width="3" stroke-linecap="round" opacity=".85">
    <path d="M250 46 Q210 34 176 52" stroke-dasharray="2 7"/>
    <path d="M156 66 Q118 92 72 118" stroke-dasharray="2 7"/>
  </g>
  <g transform="translate(166 58) rotate(40)">
    <rect x="-2" y="0" width="4" height="26" rx="2" fill="#dfe8f5" stroke="#16202c" stroke-width="1.4"/>
    <rect x="-7" y="24" width="14" height="5" rx="2" fill="#f2901e" stroke="#16202c" stroke-width="1.4"/>
  </g>
  <text x="24" y="26" font-family="Segoe UI, Arial" font-size="11" font-weight="700" fill="#ffe0ea">NINJA DA FRUTA</text>
`);

/* 34 — Túnel Cósmico 3D */
GAME_ART[34] = artSVG(34, '#0a0824', '#1b0d4a', '#7a5cff', `
  <g fill="#dfe8ff" opacity=".75">
    <circle cx="26" cy="38" r="1.4"/><circle cx="62" cy="18" r="1.2"/><circle cx="96" cy="58" r="1.4"/>
    <circle cx="240" cy="20" r="1.4"/><circle cx="286" cy="44" r="1.2"/><circle cx="300" cy="96" r="1.3"/>
    <circle cx="18" cy="102" r="1.2"/><circle cx="118" cy="30" r="1"/><circle cx="208" cy="52" r="1.2"/>
  </g>
  <circle cx="160" cy="76" r="34" fill="url(#gl34)" opacity=".9"/>
  <g fill="none" stroke-linecap="round">
    <ellipse cx="160" cy="76" rx="128" ry="60" stroke="#5fd8ff" stroke-width="2.2" opacity=".55" transform="rotate(-7 160 76)"/>
    <ellipse cx="160" cy="76" rx="98" ry="46" stroke="#a578ff" stroke-width="2" opacity=".65" transform="rotate(5 160 76)"/>
    <ellipse cx="160" cy="76" rx="72" ry="34" stroke="#5fd8ff" stroke-width="1.8" opacity=".72" transform="rotate(-4 160 76)"/>
    <ellipse cx="160" cy="76" rx="50" ry="23" stroke="#ffb056" stroke-width="1.8" opacity=".85" transform="rotate(6 160 76)"/>
    <ellipse cx="160" cy="76" rx="31" ry="14" stroke="#a578ff" stroke-width="1.5" opacity=".85" transform="rotate(-6 160 76)"/>
    <ellipse cx="160" cy="76" rx="15" ry="7" stroke="#d6ecff" stroke-width="1.3" opacity=".95"/>
    <path d="M36 46 Q160 124 286 94" stroke="#8f5cff" stroke-width="1.1" opacity=".35"/>
    <path d="M38 108 Q154 26 290 54" stroke="#5fd8ff" stroke-width="1.1" opacity=".3"/>
  </g>
  <g transform="translate(56 74) rotate(-18)">
    <polygon points="0,-17 11,0 0,17 -11,0" fill="#ff5c95"/>
    <polygon points="0,-17 11,0 0,0" fill="#ffc2da"/>
    <polygon points="-11,0 0,-17 0,0" fill="#ff8fb8"/>
    <polygon points="0,0 11,0 0,17" fill="#c2205f"/>
  </g>
  <g transform="translate(262 40) rotate(16)">
    <polygon points="0,-11 7,0 0,11 -7,0" fill="#ff5c95"/>
    <polygon points="0,-11 7,0 0,0" fill="#ffc2da"/>
    <polygon points="-7,0 0,-11 0,0" fill="#ff8fb8"/>
    <polygon points="0,0 7,0 0,11" fill="#c2205f"/>
  </g>
  <g transform="translate(214 94)">
    <circle cx="0" cy="0" r="15" fill="url(#gl34)" opacity=".9"/>
    <polygon points="0,-10 7,0 0,10 -7,0" fill="#ffd75c"/>
    <polygon points="0,-10 7,0 0,0" fill="#fff6c8"/>
    <polygon points="-7,0 0,-10 0,0" fill="#ffe98f"/>
    <polygon points="0,0 7,0 0,10" fill="#c98a1c"/>
  </g>
  <g transform="translate(150 116)">
    <polygon points="-72,-9 -20,-2 -18,9 -60,15" fill="#2f6fd0" stroke="#8fc4ff" stroke-width="1.3"/>
    <polygon points="72,-9 20,-2 18,9 60,15" fill="#2f6fd0" stroke="#8fc4ff" stroke-width="1.3"/>
    <polygon points="-66,-6 -20,-1 -20,4 -56,8" fill="#4b8be8"/>
    <polygon points="66,-6 20,-1 20,4 56,8" fill="#4b8be8"/>
    <polygon points="-72,-9 -80,-16 -62,-14" fill="#ffa63d"/>
    <polygon points="72,-9 80,-16 62,-14" fill="#ffa63d"/>
    <polygon points="0,-25 -15,10 0,24 15,10" fill="#ffb347" stroke="#ffe2ae" stroke-width="1.3"/>
    <polygon points="0,-25 -6,8 0,24 -1,-4" fill="#ffd27f" opacity=".85"/>
    <ellipse cx="-9" cy="23" rx="5" ry="3.4" fill="#7ff3ff"/>
    <ellipse cx="9" cy="23" rx="5" ry="3.4" fill="#7ff3ff"/>
    <path d="M-9 26 L-12 39 M9 26 L12 39" stroke="#7ff3ff" stroke-width="3.4" stroke-linecap="round" opacity=".7"/>
  </g>
  <text x="20" y="26" font-family="Segoe UI, Arial" font-size="12" font-weight="700" fill="#eae4ff">TÚNEL CÓSMICO 3D</text>
`);

window.GAME_ART = GAME_ART;
