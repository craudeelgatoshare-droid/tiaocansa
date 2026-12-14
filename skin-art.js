/* =========================================================
   TIÃO GAMES — desenho detalhado das skins
   Sobrescreve o desenho base e as prévias da loja usando o
   mesmo renderizador, para o personagem ficar igual em todo
   o site.
   ========================================================= */

function _skShade(hex, amount){
  if(!hex || typeof hex !== 'string' || hex[0] !== '#') return hex;
  let v = hex.slice(1);
  if(v.length === 3) v = v[0]+v[0]+v[1]+v[1]+v[2]+v[2];
  if(v.length !== 6) return hex;
  const n = parseInt(v, 16);
  if(isNaN(n)) return hex;
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (n & 255) + amount));
  return '#' + [r,g,b].map(c => c.toString(16).padStart(2,'0')).join('');
}

function _skRR(g, x, y, w, h, r){
  if(w <= 0 || h <= 0) return;
  const rad = Math.max(0, Math.min(r || 0, Math.min(w, h) / 2));
  g.beginPath();
  if(g.roundRect) g.roundRect(x, y, w, h, rad);
  else g.rect(x, y, w, h);
}

function _skFill(g, x, y, w, h, r, color){
  if(w <= 0 || h <= 0) return;
  g.fillStyle = color;
  _skRR(g, x, y, w, h, r);
  g.fill();
}

function _skStroke(g, x, y, w, h, r, color, lw){
  g.strokeStyle = color;
  g.lineWidth = lw;
  _skRR(g, x, y, w, h, r);
  g.stroke();
}

function _skCircle(g, cx, cy, r, color){
  if(r <= 0) return;
  g.fillStyle = color;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
}

function _skPoly(g, pts, fill, stroke, lw){
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for(let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  if(fill){ g.fillStyle = fill; g.fill(); }
  if(stroke){ g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

function _skLine(g, x1, y1, x2, y2, color, lw){
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

function _skShoe(g, x, y, w, h, color, line, lw, sole){
  _skFill(g, x, y, w, h * 0.72, h * 0.28, color);
  _skFill(g, x - w * 0.04, y + h * 0.58, w * 1.08, h * 0.40, h * 0.16, sole || _skShade(color, -35));
  _skLine(g, x + w * 0.18, y + h * 0.22, x + w * 0.82, y + h * 0.22, 'rgba(255,255,255,.16)', Math.max(1, lw * 0.55));
  _skStroke(g, x, y, w, h * 0.72, h * 0.28, line, lw * 0.7);
}

function _skHair(g, hx, hy, hw, hh, w, h, sc, line, lw){
  const style = sc.hairStyle || 'short';
  const hair = sc.hair || '#4a2c17';
  if(style === 'bald') return;

  g.fillStyle = hair;
  if(style === 'curly'){
    const curls = [
      [-0.01,0.12,0.090],[0.03,0.03,0.105],[0.14,-0.01,0.115],[0.28,-0.035,0.125],
      [0.44,-0.045,0.130],[0.60,-0.040,0.128],[0.76,-0.015,0.120],[0.90,0.02,0.108],
      [1.01,0.10,0.090],[-0.02,0.38,0.070],[1.02,0.38,0.070],[-0.01,0.60,0.056],[1.01,0.60,0.056]
    ];
    for(const c of curls){
      _skCircle(g, hx + hw * c[0], hy + hh * c[1], w * c[2], hair);
    }
    _skFill(g, hx + hw * 0.08, hy + hh * 0.01, hw * 0.84, hh * 0.18, h * 0.05, hair);
  } else if(style === 'long'){
    _skFill(g, hx - hw*0.04, hy + hh*0.02, hw*1.08, hh*0.28, h*0.10, hair);
    _skPoly(g, [
      [hx-hw*0.02,hy+hh*0.18],[hx-hw*0.12,hy+hh*0.74],[hx+hw*0.02,hy+hh*1.02],
      [hx+hw*0.10,hy+hh*0.62],[hx+hw*0.10,hy+hh*0.22]
    ], hair);
    _skPoly(g, [
      [hx+hw*1.02,hy+hh*0.18],[hx+hw*1.12,hy+hh*0.74],[hx+hw*0.98,hy+hh*1.02],
      [hx+hw*0.90,hy+hh*0.62],[hx+hw*0.90,hy+hh*0.22]
    ], hair);
    _skFill(g, hx + hw*0.18, hy + hh*0.09, hw*0.52, hh*0.08, h*0.03, _skShade(hair, 18));
  } else if(style === 'messy'){
    _skFill(g, hx - hw*0.03, hy + hh*0.02, hw*1.06, hh*0.22, h*0.05, hair);
    for(let i = 0; i < 7; i++){
      const px = hx + hw * (0.05 + i * 0.15);
      const tall = i % 2 ? 0.19 : 0.12;
      _skPoly(g, [
        [px - hw*0.075, hy + hh*0.11],
        [px + hw*0.020, hy - hh*tall],
        [px + hw*0.090, hy + hh*0.12]
      ], hair);
    }
    _skFill(g, hx - hw*0.02, hy + hh*0.28, hw*0.10, hh*0.28, h*0.03, hair);
    _skFill(g, hx + hw*0.92, hy + hh*0.28, hw*0.10, hh*0.28, h*0.03, hair);
  } else if(style === 'spiky'){
    _skFill(g, hx - hw*0.02, hy + hh*0.02, hw*1.04, hh*0.20, h*0.04, hair);
    for(let i = 0; i < 6; i++){
      const px = hx + hw * (0.08 + i * 0.17);
      _skPoly(g, [
        [px - hw*0.08, hy + hh*0.12],
        [px + hw*0.02, hy - hh*(i % 2 ? 0.22 : 0.16)],
        [px + hw*0.10, hy + hh*0.12]
      ], hair);
    }
  } else if(style === 'topknot'){
    _skFill(g, hx + hw*0.04, hy + hh*0.02, hw*0.92, hh*0.18, h*0.045, hair);
    _skFill(g, hx + hw*0.31, hy - hh*0.19, hw*0.38, hh*0.18, h*0.08, hair);
    _skCircle(g, hx + hw*0.50, hy - hh*0.23, w*0.13, hair);
    _skLine(g, hx + hw*0.36, hy - hh*0.13, hx + hw*0.64, hy - hh*0.15, _skShade(hair, 28), lw * 0.8);
  } else if(style === 'wavy'){
    _skFill(g, hx - hw*0.03, hy + hh*0.02, hw*1.06, hh*0.22, h*0.06, hair);
    _skPoly(g, [
      [hx+hw*0.08,hy+hh*0.10],[hx+hw*0.24,hy-hh*0.05],[hx+hw*0.52,hy+hh*0.02],
      [hx+hw*0.72,hy+hh*0.12],[hx+hw*0.94,hy+hh*0.06],[hx+hw*0.82,hy+hh*0.30],
      [hx+hw*0.60,hy+hh*0.20],[hx+hw*0.34,hy+hh*0.28],[hx+hw*0.16,hy+hh*0.20]
    ], hair);
    _skCircle(g, hx + hw*0.84, hy + hh*0.25, w*0.075, hair);
  } else if(style === 'wispy'){
    g.globalAlpha = 0.62;
    _skFill(g, hx + hw*0.04, hy + hh*0.01, hw*0.92, hh*0.20, h*0.06, hair);
    _skCircle(g, hx + hw*0.12, hy + hh*0.08, w*0.075, hair);
    _skCircle(g, hx + hw*0.30, hy - hh*0.03, w*0.060, hair);
    _skCircle(g, hx + hw*0.48, hy - hh*0.06, w*0.050, hair);
    g.globalAlpha = 1;
  } else {
    _skFill(g, hx - hw*0.035, hy + hh*0.02, hw*1.07, hh*0.22, h*0.055, hair);
    _skFill(g, hx - hw*0.035, hy + hh*0.16, hw*0.10, hh*0.30, h*0.025, hair);
    _skFill(g, hx + hw*0.935, hy + hh*0.16, hw*0.10, hh*0.30, h*0.025, hair);
    _skPoly(g, [
      [hx+hw*0.14,hy+hh*0.20],[hx+hw*0.30,hy+hh*0.07],[hx+hw*0.55,hy+hh*0.13],
      [hx+hw*0.72,hy+hh*0.04],[hx+hw*0.88,hy+hh*0.20],[hx+hw*0.62,hy+hh*0.16],
      [hx+hw*0.38,hy+hh*0.18]
    ], _skShade(hair, 18));
  }
  _skStroke(g, hx - hw*0.035, hy + hh*0.01, hw*1.07, hh*0.22, h*0.055, line, lw * 0.55);
}

function _skFace(g, hx, hy, hw, hh, w, h, sc, line, lw){
  const eyeY = hy + hh * 0.51;
  const skin = sc.skin || '#f0bd85';
  const hair = sc.hair || '#4a2c17';

  // orelhas
  _skFill(g, hx - w*0.025, hy + hh*0.47, w*0.055, hh*0.18, w*0.025, _skShade(skin, -12));
  _skFill(g, hx + hw - w*0.030, hy + hh*0.47, w*0.055, hh*0.18, w*0.025, _skShade(skin, -12));

  if(sc.robot){
    _skFill(g, hx + hw*0.10, eyeY - hh*0.10, hw*0.80, hh*0.22, hh*0.09, '#151b2b');
    _skStroke(g, hx + hw*0.10, eyeY - hh*0.10, hw*0.80, hh*0.22, hh*0.09, '#05070d', lw);
    _skCircle(g, hx + hw*0.33, eyeY + hh*0.01, w*0.045, sc.eye || '#00e0ff');
    _skCircle(g, hx + hw*0.67, eyeY + hh*0.01, w*0.045, sc.eye || '#00e0ff');
    _skFill(g, hx + hw*0.23, eyeY + hh*0.13, hw*0.54, hh*0.035, 1, '#39445f');
    _skFill(g, hx + hw*0.23, eyeY + hh*0.13, hw*0.22, hh*0.035, 1, sc.accent || '#00e0ff');
  } else {
    // sobrancelhas
    g.fillStyle = hair;
    _skFill(g, hx + hw*0.15, eyeY - hh*0.16, hw*0.23, h*0.021, 1, hair);
    _skFill(g, hx + hw*0.62, eyeY - hh*0.16, hw*0.23, h*0.021, 1, hair);
    _skLine(g, hx + hw*0.15, eyeY - hh*0.15, hx + hw*0.38, eyeY - hh*0.17, _skShade(hair, 24), Math.max(1, lw*0.7));
    _skLine(g, hx + hw*0.62, eyeY - hh*0.17, hx + hw*0.85, eyeY - hh*0.15, _skShade(hair, 24), Math.max(1, lw*0.7));

    // olhos com esclera, pupila e faísca
    const eyeW = w * 0.105, eyeH = hh * 0.185;
    _skFill(g, hx + hw*0.21, eyeY - eyeH*0.5, eyeW, eyeH, eyeH*0.46, '#fffdf4');
    _skFill(g, hx + hw*0.68, eyeY - eyeH*0.5, eyeW, eyeH, eyeH*0.46, '#fffdf4');
    const pupil = sc.eye || '#1a1a24';
    const dark = (pupil === '#ffffff' || pupil === '#f8f8fc') ? '#1a1a24' : pupil;
    _skCircle(g, hx + hw*0.265, eyeY, Math.max(1.2, w*0.034), dark);
    _skCircle(g, hx + hw*0.735, eyeY, Math.max(1.2, w*0.034), dark);
    _skCircle(g, hx + hw*0.252, eyeY - eyeH*0.16, Math.max(0.7, w*0.013), 'rgba(255,255,255,.85)');
    _skCircle(g, hx + hw*0.722, eyeY - eyeH*0.16, Math.max(0.7, w*0.013), 'rgba(255,255,255,.85)');

    // nariz e boca
    _skLine(g, hx + hw*0.50, eyeY + hh*0.08, hx + hw*0.47, eyeY + hh*0.20, 'rgba(88,48,36,.75)', Math.max(1, lw*0.7));
    _skLine(g, hx + hw*0.47, eyeY + hh*0.20, hx + hw*0.55, eyeY + hh*0.21, 'rgba(88,48,36,.55)', Math.max(1, lw*0.6));
    g.strokeStyle = 'rgba(78,36,32,.85)';
    g.lineWidth = Math.max(1.2, w*0.016);
    g.beginPath();
    g.arc(hx + hw*0.50, eyeY + hh*0.25, w*0.085, 0.18*Math.PI, 0.82*Math.PI);
    g.stroke();
  }

  // barba caprichada somente no Tião clássico
  if(sc.beard){
    g.fillStyle = hair;
    _skFill(g, hx + hw*0.02, hy + hh*0.48, hw*0.13, hh*0.32, h*0.02, hair);
    _skFill(g, hx + hw*0.85, hy + hh*0.48, hw*0.13, hh*0.32, h*0.02, hair);
    _skPoly(g, [
      [hx+hw*0.20,hy+hh*0.66],[hx+hw*0.30,hy+hh*0.59],[hx+hw*0.42,hy+hh*0.62],
      [hx+hw*0.50,hy+hh*0.59],[hx+hw*0.58,hy+hh*0.62],[hx+hw*0.70,hy+hh*0.59],
      [hx+hw*0.80,hy+hh*0.66],[hx+hw*0.76,hy+hh*0.88],[hx+hw*0.60,hy+hh*0.98],
      [hx+hw*0.50,hy+hh*0.94],[hx+hw*0.40,hy+hh*0.98],[hx+hw*0.24,hy+hh*0.88]
    ], hair);
    _skLine(g, hx + hw*0.28, hy + hh*0.68, hx + hw*0.38, hy + hh*0.72, _skShade(hair, 30), Math.max(1, lw*0.6));
    _skLine(g, hx + hw*0.62, hy + hh*0.72, hx + hw*0.72, hy + hh*0.68, _skShade(hair, 30), Math.max(1, lw*0.6));
    _skFill(g, hx + hw*0.30, hy + hh*0.66, hw*0.16, hh*0.055, 1, _skShade(hair, -18));
    _skFill(g, hx + hw*0.54, hy + hh*0.66, hw*0.16, hh*0.055, 1, _skShade(hair, -18));
  } else if(sc.bandage){
    _skFill(g, hx + hw*0.09, hy + hh*0.56, hw*0.24, hh*0.075, 2, '#e8dcc0');
    _skLine(g, hx + hw*0.10, hy + hh*0.575, hx + hw*0.31, hy + hh*0.575, '#b8a988', Math.max(1, lw*0.55));
    _skLine(g, hx + hw*0.12, hy + hh*0.61, hx + hw*0.12, hy + hh*0.69, '#b8a988', Math.max(1, lw*0.55));
    _skLine(g, hx + hw*0.22, hy + hh*0.60, hx + hw*0.22, hy + hh*0.70, '#b8a988', Math.max(1, lw*0.55));
    _skLine(g, hx + hw*0.31, hy + hh*0.60, hx + hw*0.31, hy + hh*0.68, '#b8a988', Math.max(1, lw*0.55));
  }

  // sombra de contorno do rosto
  _skStroke(g, hx, hy, hw, hh, h*0.10, line, lw * 0.65);
}

function _skLegs(g, x, w, h, legTop, legLen, sc, line, lw, legA, legB, jumping){
  const pants = sc.pants || '#1e2e5c';
  const skin = sc.skin || '#f0bd85';
  const shoes = sc.shoes || '#12131c';
  const shorts = !!sc.shorts || sc.outfit === 'gym';
  const legs = [
    { x:x + w*0.17 + legA*0.42, dx:0 },
    { x:x + w*0.57 + legB*0.42, dx:1 }
  ];
  for(const L of legs){
    const pantsH = shorts ? legLen * 0.48 : legLen;
    _skFill(g, L.x, legTop, w*0.26, pantsH, w*0.035, pants);
    _skFill(g, L.x + w*0.035, legTop + h*0.008, w*0.035, pantsH - h*0.014, 1, 'rgba(255,255,255,.10)');
    if(shorts){
      _skFill(g, L.x + w*0.035, legTop + pantsH - h*0.006, w*0.19, legLen - pantsH + h*0.008, w*0.030, skin);
      _skLine(g, L.x + w*0.05, legTop + pantsH + h*0.02, L.x + w*0.21, legTop + pantsH + h*0.02, 'rgba(0,0,0,.12)', Math.max(1, lw*0.5));
    } else {
      _skLine(g, L.x + w*0.04, legTop + legLen*0.46, L.x + w*0.22, legTop + legLen*0.46, 'rgba(0,0,0,.16)', Math.max(1, lw*0.55));
      _skFill(g, L.x + w*0.055, legTop + legLen*0.54, w*0.025, legLen*0.27, 1, 'rgba(255,255,255,.055)');
    }
    _skShoe(g, L.x - w*0.015, legTop + legLen - h*0.005, w*0.295, h*0.085, shoes, line, lw, _skShade(shoes, 24));
    _skLine(g, L.x + w*0.075, legTop + legLen + h*0.022, L.x + w*0.20, legTop + legLen + h*0.022, 'rgba(255,255,255,.28)', Math.max(1, lw*0.55));
  }
  // vão entre as pernas
  _skFill(g, x + w*0.46, legTop + h*0.005, w*0.06, legLen*0.72, 1, 'rgba(0,0,0,.20)');
}

function _skArm(g, side, x, w, h, ty, th, run, t, sc, outfit, line, lw){
  const skin = sc.skin || '#f0bd85';
  const sw = (run ? Math.sin(t*16) : 0) * 3 * side;
  const ax = side < 0 ? x - w*0.055 : x + w*0.895;
  const ay = ty + th*0.04 + sw;
  const aw = w*0.16, ah = th*0.90;
  const shortSleeve = (outfit === 'tee' && sc.shortSleeves) || outfit === 'gym';
  const wideSleeve = outfit === 'robe';
  const sleeveColor = (outfit === 'robot') ? sc.jacket : (outfit === 'armor') ? (sc.armor || sc.jacket) : sc.jacket;

  if(wideSleeve){
    _skPoly(g, [
      [ax - (side<0?w*0.02:0), ay],
      [ax + aw*1.25, ay + ah*0.10],
      [ax + aw*1.55, ay + ah*0.74],
      [ax + aw*0.58, ay + ah*0.62]
    ], sleeveColor, line, lw*0.7);
    _skFill(g, ax + aw*0.28, ay + ah*0.60, aw*0.58, h*0.075, w*0.025, skin);
  } else {
    _skFill(g, ax, ay, aw, ah*(shortSleeve?0.48:1), aw*0.30, sleeveColor);
    _skStroke(g, ax, ay, aw, ah*(shortSleeve?0.48:1), aw*0.30, line, lw*0.7);
    if(shortSleeve){
      _skFill(g, ax + aw*0.18, ay + ah*0.40, aw*0.64, ah*0.54, aw*0.28, skin);
      _skLine(g, ax + aw*0.22, ay + ah*0.48, ax + aw*0.76, ay + ah*0.48, 'rgba(0,0,0,.12)', Math.max(1, lw*0.55));
      _skFill(g, ax + aw*0.12, ay + ah*0.83, aw*0.76, h*0.075, aw*0.25, skin);
    } else {
      _skFill(g, ax + aw*0.10, ay + ah*0.82, aw*0.80, h*0.080, aw*0.25, skin);
      _skFill(g, ax + aw*0.06, ay + ah*0.76, aw*0.88, h*0.035, aw*0.15, _skShade(sleeveColor, -18));
      _skStroke(g, ax, ay, aw, ah, aw*0.30, line, lw*0.7);
      _skLine(g, ax + aw*0.18, ay + ah*0.16, ax + aw*0.18, ay + ah*0.76, 'rgba(0,0,0,.12)', Math.max(1, lw*0.55));
      _skLine(g, ax + aw*0.82, ay + ah*0.18, ax + aw*0.82, ay + ah*0.72, 'rgba(255,255,255,.10)', Math.max(1, lw*0.55));
    }
  }
  if(outfit === 'armor'){
    _skCircle(g, ax + aw*0.50, ay + ah*0.10, aw*0.62, sc.armor || sc.jacket);
    _skStroke(g, ax + aw*0.50 - aw*0.62, ay + ah*0.10 - aw*0.62, aw*1.24, aw*1.24, aw*0.62, line, lw*0.7);
    _skCircle(g, ax + aw*0.50, ay + ah*0.10, aw*0.20, sc.trim || '#ffd166');
  }
  if(outfit === 'robot'){
    _skLine(g, ax + aw*0.08, ay + ah*0.42, ax + aw*0.92, ay + ah*0.42, 'rgba(0,0,0,.28)', lw*0.8);
    _skCircle(g, ax + aw*0.50, ay + ah*0.42, Math.max(1.2, w*0.020), sc.accent || '#00e0ff');
  }
}

function _skTorso(g, x, ty, w, th, sc, outfit, line, lw){
  const bx = x + w*0.08, bw = w*0.84;
  const body = sc.jacket || '#f2901e';
  const dark = sc.jacket2 || _skShade(body, -28);
  const shirt = sc.shirt || '#2f6fd0';
  const accent = sc.accent || '#ffd166';
  const trim = sc.trim || accent;
  const ink = 'rgba(16,12,20,.30)';

  if(outfit === 'ghost'){
    g.globalAlpha = 0.88;
    _skPoly(g, [
      [bx,ty],[bx+bw,ty],[bx+bw*1.06,ty+th*0.36],[bx+bw*1.13,ty+th*0.88],
      [bx+bw*0.92,ty+th*1.42],[bx+bw*0.72,ty+th*1.20],[bx+bw*0.52,ty+th*1.44],
      [bx+bw*0.30,ty+th*1.18],[bx+bw*0.08,ty+th*1.40],[bx-bw*0.07,ty+th*0.82],
      [bx-bw*0.02,ty+th*0.30]
    ], body, line, lw*0.75);
    _skFill(g, bx+bw*0.32, ty+th*0.18, bw*0.36, th*0.88, w*0.10, shirt);
    _skCircle(g, bx+bw*0.35, ty+th*0.50, w*0.035, accent);
    _skCircle(g, bx+bw*0.66, ty+th*0.75, w*0.028, accent);
    g.globalAlpha = 1;
    return;
  }

  if(outfit === 'whale'){
    const cx = x + w/2;
    g.fillStyle = body;
    g.strokeStyle = line;
    g.lineWidth = lw;
    g.beginPath();
    g.ellipse(cx, ty + th*0.72, bw*0.73, th*1.42, 0, 0, Math.PI*2);
    g.fill(); g.stroke();
    _skFill(g, cx-bw*0.48, ty+th*0.92, bw*0.96, th*0.54, th*0.25, shirt);
    g.strokeStyle = 'rgba(23,74,116,.38)';
    g.lineWidth = Math.max(1, lw*0.55);
    for(let i=0; i<4; i++){
      g.beginPath();
      g.arc(cx - bw*0.30 + i*bw*0.18, ty + th*0.64, w*0.075, 0.15*Math.PI, 0.85*Math.PI);
      g.stroke();
    }
    _skFill(g, cx-bw*0.52, ty+th*0.45, bw*0.16, th*0.25, w*0.03, dark);
    _skFill(g, cx+bw*0.36, ty+th*0.45, bw*0.16, th*0.25, w*0.03, dark);
    return;
  }

  if(outfit === 'robe'){
    _skPoly(g, [
      [bx-bw*0.04,ty],[bx+bw*1.04,ty],[bx+bw*1.24,ty+th*1.72],
      [bx+bw*0.70,ty+th*1.78],[bx+bw*0.50,ty+th*1.66],[bx+bw*0.30,ty+th*1.78],
      [bx-bw*0.24,ty+th*1.70]
    ], body, line, lw*0.8);
    _skFill(g, bx+bw*0.34, ty, bw*0.32, th*1.54, w*0.03, shirt);
    _skFill(g, bx-bw*0.02, ty+th*0.66, bw*1.06, th*0.17, 2, accent);
    _skFill(g, bx+bw*0.24, ty+th*0.66, bw*0.18, th*0.17, 1, _skShade(accent, -32));
    _skFill(g, bx+bw*0.58, ty+th*0.66, bw*0.18, th*0.17, 1, _skShade(accent, -32));
    _skFill(g, bx-bw*0.18, ty+th*1.58, bw*1.38, th*0.09, 2, _skShade(body, -26));
    for(let i=0; i<5; i++){
      const sx = bx + bw*(0.14 + i*0.18), sy = ty + th*(0.28 + (i%2)*0.62);
      _skLine(g, sx-w*0.022, sy, sx+w*0.022, sy, accent, Math.max(1, lw*0.65));
      _skLine(g, sx, sy-w*0.022, sx, sy+w*0.022, accent, Math.max(1, lw*0.65));
    }
    _skPoly(g, [[bx+bw*0.30,ty],[bx+bw*0.50,ty+th*0.28],[bx+bw*0.70,ty]], shirt, line, lw*0.6);
    return;
  }

  if(outfit === 'armor'){
    const metal = sc.armor || body;
    _skFill(g, bx, ty, bw, th, w*0.08, metal);
    _skFill(g, bx+bw*0.10, ty+th*0.10, bw*0.80, th*0.68, w*0.06, _skShade(metal, 12));
    _skLine(g, bx+bw*0.50, ty+th*0.03, bx+bw*0.50, ty+th*0.82, _skShade(metal, -36), lw);
    _skFill(g, bx+bw*0.18, ty+th*0.06, bw*0.09, th*0.34, 1, trim);
    _skFill(g, bx+bw*0.73, ty+th*0.06, bw*0.09, th*0.34, 1, trim);
    _skFill(g, bx+bw*0.18, ty+th*0.70, bw*0.64, th*0.15, 2, _skShade(metal, -34));
    _skCircle(g, bx+bw*0.50, ty+th*0.70, Math.max(1.6, w*0.032), trim);
    for(let i=0; i<3; i++){
      _skFill(g, bx+bw*0.30, ty+th*(0.88 + i*0.22), bw*0.40, th*0.16, w*0.02, i%2 ? _skShade(metal, -16) : metal);
    }
    _skStroke(g, bx, ty, bw, th, w*0.08, line, lw*0.75);
    return;
  }

  if(outfit === 'royal'){
    _skFill(g, bx, ty, bw, th, w*0.07, body);
    _skPoly(g, [[bx,ty],[bx+bw*0.30,ty],[bx+bw*0.68,ty+th],[bx+bw*0.34,ty+th]], accent);
    _skFill(g, bx+bw*0.34, ty+th*0.12, bw*0.32, th*0.78, 2, shirt);
    _skFill(g, bx+bw*0.08, ty+th*0.80, bw*0.84, th*0.14, 2, _skShade(body, -30));
    _skCircle(g, bx+bw*0.47, ty+th*0.30, w*0.040, '#e02f2f');
    _skCircle(g, bx+bw*0.60, ty+th*0.44, w*0.034, '#2f8cff');
    _skCircle(g, bx+bw*0.47, ty+th*0.58, w*0.034, '#b6ff3d');
    _skCircle(g, bx+bw*0.06, ty+th*0.08, w*0.095, _skShade(body, 18));
    _skCircle(g, bx+bw*0.94, ty+th*0.08, w*0.095, _skShade(body, 18));
    _skLine(g, bx+bw*0.03, ty+th*0.18, bx+bw*0.03, ty+th*0.40, trim, lw);
    _skLine(g, bx+bw*0.97, ty+th*0.18, bx+bw*0.97, ty+th*0.40, trim, lw);
    _skStroke(g, bx, ty, bw, th, w*0.07, line, lw*0.7);
    return;
  }

  if(outfit === 'ninja'){
    _skFill(g, bx, ty, bw, th, w*0.08, body);
    _skPoly(g, [[bx,ty],[bx+bw*0.28,ty],[bx+bw*0.82,ty+th],[bx+bw*0.54,ty+th]], accent);
    _skFill(g, bx+bw*0.06, ty+th*0.74, bw*0.88, th*0.16, 2, _skShade(body, -18));
    _skFill(g, bx+bw*0.46, ty+th*0.72, bw*0.12, th*0.20, 1, accent);
    _skLine(g, bx+bw*0.18, ty+th*0.18, bx+bw*0.76, ty+th*0.68, 'rgba(255,255,255,.15)', lw*0.8);
    _skLine(g, bx+bw*0.22, ty+th*0.34, bx+bw*0.58, ty+th*0.34, _skShade(body, 18), lw*0.7);
    _skStroke(g, bx, ty, bw, th, w*0.08, line, lw*0.7);
    return;
  }

  if(outfit === 'suit'){
    _skFill(g, bx, ty, bw, th, w*0.08, body);
    _skFill(g, bx+bw*0.08, ty+th*0.12, bw*0.84, th*0.68, w*0.04, _skShade(body, 8));
    _skFill(g, bx+bw*0.16, ty+th*0.08, bw*0.15, th*0.70, 2, accent);
    _skFill(g, bx+bw*0.69, ty+th*0.08, bw*0.15, th*0.70, 2, accent);
    _skFill(g, bx+bw*0.34, ty+th*0.22, bw*0.32, th*0.30, w*0.02, '#26304a');
    _skCircle(g, bx+bw*0.42, ty+th*0.37, w*0.025, '#00e0ff');
    _skCircle(g, bx+bw*0.58, ty+th*0.37, w*0.025, '#b6ff3d');
    _skFill(g, bx+bw*0.10, ty+th*0.78, bw*0.80, th*0.15, 2, _skShade(body, -34));
    _skFill(g, bx+bw*0.45, ty+th*0.78, bw*0.10, th*0.15, 1, accent);
    _skStroke(g, bx, ty, bw, th, w*0.08, line, lw*0.7);
    return;
  }

  if(outfit === 'chef'){
    _skFill(g, bx, ty, bw, th, w*0.08, body);
    _skFill(g, bx+bw*0.19, ty+th*0.14, bw*0.62, th*0.86, w*0.045, _skShade(body, 10));
    _skFill(g, bx+bw*0.12, ty+th*0.74, bw*0.76, th*0.24, 2, _skShade(body, -8));
    _skFill(g, bx+bw*0.30, ty, bw*0.40, th*0.13, 2, _skShade(body, -20));
    for(let i=0; i<3; i++){
      _skCircle(g, bx+bw*0.40, ty+th*(0.28+i*0.20), Math.max(1.2, w*0.022), _skShade(body, -36));
      _skCircle(g, bx+bw*0.60, ty+th*(0.28+i*0.20), Math.max(1.2, w*0.022), _skShade(body, -36));
    }
    _skPoly(g, [[bx+bw*0.32,ty],[bx+bw*0.50,ty+th*0.24],[bx+bw*0.68,ty]], accent, line, lw*0.6);
    _skStroke(g, bx, ty, bw, th, w*0.08, line, lw*0.7);
    return;
  }

  if(outfit === 'torn'){
    _skFill(g, bx, ty, bw, th*0.82, w*0.06, body);
    _skFill(g, bx+bw*0.38, ty+th*0.12, bw*0.24, th*0.60, w*0.03, shirt);
    _skPoly(g, [
      [bx,ty+th*0.76],[bx+bw*0.10,ty+th*1.02],[bx+bw*0.20,ty+th*0.80],
      [bx+bw*0.32,ty+th*1.05],[bx+bw*0.44,ty+th*0.82],[bx+bw*0.56,ty+th*1.00],
      [bx+bw*0.68,ty+th*0.80],[bx+bw*0.80,ty+th*1.04],[bx+bw,ty+th*0.78]
    ], body);
    _skFill(g, bx+bw*0.12, ty+th*0.30, bw*0.18, th*0.18, 2, _skShade(body, 18));
    _skLine(g, bx+bw*0.15, ty+th*0.31, bx+bw*0.27, ty+th*0.31, 'rgba(20,16,20,.48)', Math.max(1, lw*0.55));
    _skLine(g, bx+bw*0.15, ty+th*0.39, bx+bw*0.27, ty+th*0.39, 'rgba(20,16,20,.48)', Math.max(1, lw*0.55));
    _skLine(g, bx+bw*0.15, ty+th*0.47, bx+bw*0.27, ty+th*0.47, 'rgba(20,16,20,.48)', Math.max(1, lw*0.55));
    _skLine(g, bx+bw*0.65, ty+th*0.24, bx+bw*0.80, ty+th*0.24, 'rgba(20,16,20,.48)', Math.max(1, lw*0.55));
    _skLine(g, bx+bw*0.65, ty+th*0.33, bx+bw*0.80, ty+th*0.33, 'rgba(20,16,20,.48)', Math.max(1, lw*0.55));
    _skStroke(g, bx, ty, bw, th*0.82, w*0.06, line, lw*0.7);
    return;
  }

  if(outfit === 'robot'){
    _skFill(g, bx, ty, bw, th, w*0.06, body);
    _skFill(g, bx+bw*0.12, ty+th*0.12, bw*0.76, th*0.66, w*0.03, _skShade(body, 10));
    _skLine(g, bx+bw*0.12, ty+th*0.40, bx+bw*0.88, ty+th*0.40, 'rgba(20,28,44,.38)', lw);
    _skFill(g, bx+bw*0.36, ty+th*0.26, bw*0.28, th*0.22, w*0.02, '#182033');
    _skCircle(g, bx+bw*0.50, ty+th*0.37, w*0.035, accent);
    _skFill(g, bx+bw*0.08, ty+th*0.78, bw*0.84, th*0.14, 2, _skShade(body, -30));
    _skCircle(g, bx+bw*0.18, ty+th*0.17, Math.max(1.2, w*0.020), '#dce6f8');
    _skCircle(g, bx+bw*0.82, ty+th*0.17, Math.max(1.2, w*0.020), '#dce6f8');
    _skCircle(g, bx+bw*0.18, ty+th*0.64, Math.max(1.2, w*0.020), '#dce6f8');
    _skCircle(g, bx+bw*0.82, ty+th*0.64, Math.max(1.2, w*0.020), '#dce6f8');
    _skStroke(g, bx, ty, bw, th, w*0.06, line, lw*0.75);
    return;
  }

  if(outfit === 'gym'){
    _skFill(g, bx+bw*0.10, ty, bw*0.80, th, w*0.05, body);
    _skFill(g, bx+bw*0.18, ty+th*0.08, bw*0.64, th*0.80, w*0.03, shirt);
    _skFill(g, bx+bw*0.12, ty, bw*0.13, th*0.30, 2, shirt);
    _skFill(g, bx+bw*0.75, ty, bw*0.13, th*0.30, 2, shirt);
    _skFill(g, bx+bw*0.10, ty+th*0.76, bw*0.80, th*0.13, 2, _skShade(shirt, -34));
    _skFill(g, bx+bw*0.42, ty+th*0.76, bw*0.16, th*0.13, 1, accent);
    _skStroke(g, bx+bw*0.10, ty, bw*0.80, th, w*0.05, line, lw*0.65);
    return;
  }

  if(outfit === 'tee'){
    _skFill(g, bx, ty, bw, th, w*0.07, shirt);
    _skFill(g, bx+bw*0.13, ty+th*0.76, bw*0.74, th*0.14, 2, _skShade(shirt, -20));
    _skPoly(g, [[bx+bw*0.30,ty],[bx+bw*0.50,ty+th*0.22],[bx+bw*0.70,ty]], skinLike(sc, shirt), line, lw*0.55);
    if(sc.shirtPrint === 'circle'){
      _skCircle(g, bx+bw*0.50, ty+th*0.52, w*0.075, '#111117');
      _skCircle(g, bx+bw*0.48, ty+th*0.49, w*0.020, 'rgba(255,255,255,.18)');
    }
    _skStroke(g, bx, ty, bw, th, w*0.07, line, lw*0.65);
    return;
  }

  if(outfit === 'coat'){
    _skFill(g, bx, ty, bw, th*1.14, w*0.07, body);
    _skFill(g, bx+bw*0.34, ty+th*0.02, bw*0.32, th*0.94, 2, shirt);
    _skPoly(g, [[bx+bw*0.02,ty],[bx+bw*0.32,ty],[bx+bw*0.24,ty+th*0.42]], dark);
    _skPoly(g, [[bx+bw*0.98,ty],[bx+bw*0.68,ty],[bx+bw*0.76,ty+th*0.42]], dark);
    _skFill(g, bx+bw*0.06, ty+th*0.72, bw*0.88, th*0.12, 1, _skShade(body, -36));
    _skFill(g, bx+bw*0.42, ty+th*0.72, bw*0.16, th*0.12, 1, accent);
    for(let i=0; i<3; i++) _skCircle(g, bx+bw*0.60, ty+th*(0.24+i*0.18), Math.max(1.2, w*0.022), accent);
    _skLine(g, bx+bw*0.50, ty+th*0.10, bx+bw*0.50, ty+th*0.68, 'rgba(20,16,20,.22)', lw*0.7);
    _skStroke(g, bx, ty, bw, th*1.14, w*0.07, line, lw*0.7);
    return;
  }

  // jaqueta clássica / DJ / Enaldo
  _skFill(g, bx, ty, bw, th, w*0.07, body);
  _skFill(g, bx+bw*0.40, ty+th*0.02, bw*0.20, th*0.94, 1, shirt);
  _skPoly(g, [[bx+bw*0.04,ty],[bx+bw*0.40,ty+th*0.04],[bx+bw*0.32,ty+th*0.42],[bx+bw*0.14,ty+th*0.18]], dark);
  _skPoly(g, [[bx+bw*0.96,ty],[bx+bw*0.60,ty+th*0.04],[bx+bw*0.68,ty+th*0.42],[bx+bw*0.86,ty+th*0.18]], dark);
  _skLine(g, bx+bw*0.50, ty+th*0.10, bx+bw*0.50, ty+th*0.98, 'rgba(15,12,18,.52)', lw*0.8);
  for(let i=0; i<4; i++) _skLine(g, bx+bw*0.47, ty+th*(0.20+i*0.18), bx+bw*0.53, ty+th*(0.20+i*0.18), 'rgba(255,255,255,.22)', Math.max(1, lw*0.45));
  _skFill(g, bx+bw*0.08, ty+th*0.74, bw*0.26, th*0.18, 2, _skShade(body, -22));
  _skFill(g, bx+bw*0.66, ty+th*0.74, bw*0.26, th*0.18, 2, _skShade(body, -22));
  _skFill(g, bx+bw*0.08, ty+th*0.87, bw*0.84, th*0.13, 2, _skShade(body, -34));
  if(sc.shirtPrint === 'circle'){
    _skCircle(g, bx+bw*0.50, ty+th*0.52, w*0.070, '#111117');
    _skCircle(g, bx+bw*0.48, ty+th*0.49, w*0.018, 'rgba(255,255,255,.18)');
  }
  _skStroke(g, bx, ty, bw, th, w*0.07, line, lw*0.7);
}

function skinLike(sc, fallback){
  return sc.skin || fallback || '#f0bd85';
}

function _skBack(g, x, y, w, h, ty, th, sc, outfit, line, lw){
  const bx = x + w*0.08, bw = w*0.84;
  const body = sc.jacket || '#f2901e';
  const accent = sc.accent || '#ffd166';

  if(outfit === 'royal'){
    _skPoly(g, [
      [bx+bw*0.04,ty+th*0.08],[bx+bw*0.96,ty+th*0.08],
      [bx+bw*1.22,ty+th*1.72],[bx+bw*0.84,ty+th*1.96],
      [bx+bw*0.50,ty+th*1.78],[bx+bw*0.16,ty+th*1.96],
      [bx-bw*0.22,ty+th*1.72]
    ], _skShade(accent, -58), line, lw*0.65);
    _skLine(g, bx+bw*0.14, ty+th*0.32, bx+bw*0.02, ty+th*1.64, accent, lw*0.8);
    _skLine(g, bx+bw*0.86, ty+th*0.32, bx+bw*0.98, ty+th*1.64, accent, lw*0.8);
  } else if(outfit === 'coat'){
    _skPoly(g, [
      [bx+bw*0.05,ty+th*0.70],[bx+bw*0.28,ty+th*0.86],
      [bx+bw*0.22,ty+th*1.82],[bx+bw*0.02,ty+th*1.66]
    ], _skShade(body, -26), line, lw*0.55);
    _skPoly(g, [
      [bx+bw*0.95,ty+th*0.70],[bx+bw*0.72,ty+th*0.86],
      [bx+bw*0.78,ty+th*1.82],[bx+bw*0.98,ty+th*1.66]
    ], _skShade(body, -26), line, lw*0.55);
  } else if(outfit === 'robe'){
    _skPoly(g, [
      [bx+bw*0.16,ty+th*0.40],[bx+bw*0.84,ty+th*0.40],
      [bx+bw*1.08,ty+th*1.68],[bx+bw*0.50,ty+th*1.56],
      [bx-bw*0.08,ty+th*1.68]
    ], _skShade(body, -28));
  }

  if(sc.accessory === 'wizard'){
    const sx = x + w*1.04, top = ty - th*0.75, bot = ty + th*1.82;
    _skLine(g, sx, top, sx - w*0.035, bot, '#7a4f24', Math.max(2, w*0.045));
    _skLine(g, sx - w*0.012, top, sx - w*0.045, bot, '#c49a62', Math.max(1, w*0.018));
    _skCircle(g, sx, top, w*0.115, '#3b2a6b');
    _skCircle(g, sx, top, w*0.072, accent);
    _skCircle(g, sx, top, w*0.030, '#fff3a8');
    _skLine(g, sx-w*0.15, top, sx+w*0.15, top, accent, Math.max(1.2, lw*0.7));
    _skLine(g, sx-w*0.11, top-w*0.11, sx+w*0.11, top+w*0.11, accent, Math.max(1, lw*0.55));
  }

  if(sc.accessory === 'samurai'){
    const gx1 = bx+bw*0.96, gy1 = ty+th*0.08, gx2 = bx+bw*0.16, gy2 = ty+th*1.58;
    _skLine(g, gx1, gy1, gx2, gy2, '#161a24', Math.max(2, w*0.045));
    _skLine(g, gx1, gy1, gx2, gy2, '#ffd166', Math.max(1, w*0.018));
    _skFill(g, gx1-w*0.035, gy1-h*0.025, w*0.070, h*0.050, 2, '#d9b45a');
  }
}

function _skAccessory(g, x, y, w, h, ty, th, hx, hy, hw, hh, sc, outfit, line, lw){
  const accent = sc.accent || '#ffd166';
  const skin = sc.skin || '#f0bd85';
  const hair = sc.hair || '#4a2c17';
  const eyeY = hy + hh*0.51;

  // lenços e bandanas de pescoço
  if(sc.scarf){
    _skPoly(g, [
      [hx+hw*0.18,ty-th*0.02],[hx+hw*0.82,ty-th*0.02],
      [hx+hw*0.74,ty+th*0.24],[hx+hw*0.26,ty+th*0.24]
    ], sc.scarf, line, lw*0.55);
    _skPoly(g, [
      [hx+hw*0.63,ty+th*0.08],[hx+hw*0.80,ty+th*0.42],
      [hx+hw*0.60,ty+th*0.34]
    ], _skShade(sc.scarf, -20));
  }
  if(sc.bandana){
    _skPoly(g, [
      [hx+hw*0.16,ty-th*0.02],[hx+hw*0.84,ty-th*0.02],
      [hx+hw*0.50,ty+th*0.34]
    ], sc.bandana, line, lw*0.55);
    _skLine(g, hx+hw*0.22, ty+th*0.03, hx+hw*0.78, ty+th*0.03, 'rgba(255,255,255,.25)', Math.max(1, lw*0.5));
  }

  if(sc.accessory === 'capBack'){
    const cap = sc.cap || '#e02f2f';
    _skFill(g, hx-w*0.03, hy-h*0.098, hw+w*0.06, h*0.098, h*0.035, cap);
    _skFill(g, hx+hw*0.50, hy-h*0.100, hw*0.58, h*0.042, h*0.020, _skShade(cap, -18));
    _skStroke(g, hx-w*0.03, hy-h*0.098, hw+w*0.06, h*0.098, h*0.035, line, lw*0.65);
    _skLine(g, hx+w*0.015, hy-h*0.056, hx+hw-w*0.015, hy-h*0.056, 'rgba(0,0,0,.20)', lw*0.6);
    _skCircle(g, hx+hw*0.50, hy-h*0.095, h*0.025, _skShade(cap, 18));
    _skCircle(g, hx+hw*0.50, hy-h*0.095, h*0.010, _skShade(cap, -30));
  } else if(sc.accessory === 'headband'){
    _skFill(g, hx-w*0.02, hy+hh*0.23, hw+w*0.04, h*0.050, h*0.012, accent);
    _skLine(g, hx, hy+hh*0.245, hx+hw, hy+hh*0.245, 'rgba(255,255,255,.38)', Math.max(1, lw*0.6));
    _skPoly(g, [[hx+hw*0.88,hy+hh*0.24],[hx+hw*1.10,hy+hh*0.36],[hx+hw*0.94,hy+hh*0.42]], accent);
  } else if(sc.accessory === 'ninja'){
    _skFill(g, hx-w*0.02, hy+hh*0.60, hw+w*0.04, hh*0.34, h*0.028, _skShade(sc.jacket, -8));
    _skFill(g, hx-w*0.02, hy+hh*0.23, hw+w*0.04, h*0.055, h*0.012, accent);
    _skFill(g, hx+hw*0.17, hy+hh*0.58, hw*0.66, hh*0.055, hh*0.02, 'rgba(5,5,10,.38)');
    _skPoly(g, [[hx+hw*0.88,hy+hh*0.27],[hx+hw*1.14,hy+hh*0.38],[hx+hw*0.90,hy+hh*0.49]], accent);
    _skLine(g, hx-w*0.02, hy+hh*0.61, hx+hw+w*0.02, hy+hh*0.61, 'rgba(255,255,255,.16)', Math.max(1, lw*0.55));
  } else if(sc.accessory === 'helmet'){
    g.save();
    g.globalAlpha = 0.20;
    _skCircle(g, hx+hw*0.50, hy+hh*0.50, hw*0.68, '#9fe8ff');
    g.restore();
    g.strokeStyle = 'rgba(159,232,255,.92)';
    g.lineWidth = Math.max(1.4, lw*0.9);
    g.beginPath(); g.arc(hx+hw*0.50, hy+hh*0.50, hw*0.68, 0, Math.PI*2); g.stroke();
    _skFill(g, hx+hw*0.05, hy+hh*0.82, hw*0.90, h*0.070, h*0.025, sc.jacket2 || '#c9d4e8');
    _skFill(g, hx+hw*0.14, hy+hh*0.28, hw*0.17, hh*0.10, hh*0.04, 'rgba(255,255,255,.48)');
    _skCircle(g, hx+hw*0.85, hy+hh*0.50, w*0.035, accent);
  } else if(sc.accessory === 'chefhat'){
    _skFill(g, hx+hw*0.06, hy-h*0.145, hw*0.88, h*0.095, h*0.020, '#f7f7f2');
    _skCircle(g, hx+hw*0.26, hy-h*0.135, h*0.075, '#f7f7f2');
    _skCircle(g, hx+hw*0.50, hy-h*0.170, h*0.090, '#fbfbf7');
    _skCircle(g, hx+hw*0.74, hy-h*0.135, h*0.075, '#f7f7f2');
    _skStroke(g, hx+hw*0.06, hy-h*0.145, hw*0.88, h*0.095, h*0.020, line, lw*0.6);
    _skLine(g, hx+hw*0.12, hy-h*0.105, hx+hw*0.88, hy-h*0.105, 'rgba(0,0,0,.12)', lw*0.55);
    _skLine(g, hx+hw*0.18, hy-h*0.125, hx+hw*0.28, hy-h*0.185, 'rgba(0,0,0,.08)', lw*0.55);
  } else if(sc.accessory === 'crown'){
    _skPoly(g, [
      [hx+hw*0.10,hy-h*0.010],[hx+hw*0.16,hy-h*0.160],[hx+hw*0.33,hy-h*0.045],
      [hx+hw*0.50,hy-h*0.185],[hx+hw*0.67,hy-h*0.045],[hx+hw*0.84,hy-h*0.160],
      [hx+hw*0.90,hy-h*0.010]
    ], '#ffd166', line, lw*0.65);
    _skFill(g, hx+hw*0.13, hy-h*0.020, hw*0.74, h*0.040, 1, '#fff3a8');
    _skCircle(g, hx+hw*0.28, hy-h*0.088, Math.max(1.2, w*0.023), '#e02f2f');
    _skCircle(g, hx+hw*0.50, hy-h*0.082, Math.max(1.2, w*0.027), '#2f8cff');
    _skCircle(g, hx+hw*0.72, hy-h*0.088, Math.max(1.2, w*0.023), '#b6ff3d');
  } else if(sc.accessory === 'antenna'){
    _skLine(g, hx+hw*0.50, hy-h*0.010, hx+hw*0.50, hy-h*0.135, sc.jacket2 || '#657396', Math.max(1.6, w*0.028));
    _skCircle(g, hx+hw*0.50, hy-h*0.155, w*0.052, accent);
    _skCircle(g, hx+hw*0.50, hy-h*0.155, w*0.022, '#fff3a8');
  } else if(sc.accessory === 'knight'){
    _skFill(g, hx-w*0.04, hy-h*0.080, hw+w*0.08, h*0.080, h*0.030, '#aeb9cc');
    _skStroke(g, hx-w*0.04, hy-h*0.080, hw+w*0.08, h*0.080, h*0.030, line, lw*0.7);
    _skFill(g, hx-w*0.05, hy+hh*0.20, w*0.105, hh*0.58, w*0.025, '#8d99b0');
    _skFill(g, hx+hw-w*0.055, hy+hh*0.20, w*0.105, hh*0.58, w*0.025, '#8d99b0');
    _skFill(g, hx+w*0.010, hy+hh*0.18, hw-w*0.020, h*0.030, 1, '#d7e0ef');
    _skFill(g, hx-w*0.04, hy+hh*0.78, w*0.105, hh*0.20, w*0.020, '#8d99b0');
    _skFill(g, hx+hw-w*0.065, hy+hh*0.78, w*0.105, hh*0.20, w*0.020, '#8d99b0');
    _skLine(g, hx+hw*0.10, hy+hh*0.84, hx+hw*0.90, hy+hh*0.84, '#5a657c', lw*0.7);
    _skPoly(g, [[hx+hw*0.50,hy-h*0.185],[hx+hw*0.64,hy-h*0.015],[hx+hw*0.36,hy-h*0.015]], sc.accent || '#ff3d5e', line, lw*0.6);
    _skCircle(g, hx+hw*0.22, hy+hh*0.30, Math.max(1, w*0.018), '#d7e0ef');
    _skCircle(g, hx+hw*0.78, hy+hh*0.30, Math.max(1, w*0.018), '#d7e0ef');
  } else if(sc.accessory === 'phones'){
    g.strokeStyle = accent;
    g.lineWidth = Math.max(2.4, w*0.080);
    g.beginPath(); g.arc(hx+hw*0.50, hy+hh*0.38, hw*0.70, Math.PI*1.04, Math.PI*1.96); g.stroke();
    _skFill(g, hx-w*0.075, hy+hh*0.33, w*0.130, h*0.115, w*0.040, accent);
    _skFill(g, hx+hw-w*0.055, hy+hh*0.33, w*0.130, h*0.115, w*0.040, accent);
    _skFill(g, hx-w*0.058, hy+hh*0.36, w*0.060, h*0.075, w*0.025, '#24243a');
    _skFill(g, hx+hw-w*0.002, hy+hh*0.36, w*0.060, h*0.075, w*0.025, '#24243a');
    _skLine(g, hx-w*0.010, hy+hh*0.78, hx+w*0.050, hy+hh*1.02, '#24243a', Math.max(1.2, lw*0.65));
  } else if(sc.accessory === 'whale'){
    const cx = x+w*0.50, wy = ty + th*0.80;
    _skPoly(g, [[cx-w*0.52,wy-h*0.045],[cx-w*0.83,wy-h*0.22],[cx-w*0.78,wy+h*0.04],[cx-w*0.86,wy+h*0.23],[cx-w*0.46,wy+h*0.09]], _skShade(sc.jacket, -24), line, lw*0.55);
    _skFill(g, cx-w*0.09, hy+hh*0.86, w*0.18, h*0.040, 2, _skShade(sc.jacket, -30));
    _skPoly(g, [[cx-w*0.58,wy+h*0.02],[cx-w*0.78,wy+h*0.18],[cx-w*0.40,wy+h*0.17]], sc.jacket2 || '#2f7fc4', line, lw*0.45);
    _skPoly(g, [[cx+w*0.58,wy+h*0.02],[cx+w*0.78,wy+h*0.18],[cx+w*0.40,wy+h*0.17]], sc.jacket2 || '#2f7fc4', line, lw*0.45);
    _skCircle(g, cx-w*0.34, wy-h*0.02, w*0.060, '#fff');
    _skCircle(g, cx+w*0.34, wy-h*0.02, w*0.060, '#fff');
    _skCircle(g, cx-w*0.34, wy-h*0.01, w*0.028, '#10121c');
    _skCircle(g, cx+w*0.34, wy-h*0.01, w*0.028, '#10121c');
    g.strokeStyle = '#174a74'; g.lineWidth = Math.max(1.2, lw*0.7);
    g.beginPath(); g.arc(cx, wy+h*0.06, w*0.11, 0.15*Math.PI, 0.85*Math.PI); g.stroke();
    _skLine(g, cx-w*0.12, hy+hh*0.92, cx-w*0.20, hy+hh*1.30, 'rgba(191,233,255,.80)', Math.max(1.2, lw*0.65));
    _skLine(g, cx+w*0.12, hy+hh*0.92, cx+w*0.20, hy+hh*1.30, 'rgba(191,233,255,.80)', Math.max(1.2, lw*0.65));
    _skCircle(g, cx-w*0.20, hy+hh*1.33, w*0.042, 'rgba(191,233,255,.80)');
    _skCircle(g, cx+w*0.20, hy+hh*1.33, w*0.042, 'rgba(191,233,255,.80)');
  } else if(sc.accessory === 'pirate'){
    const hat = sc.hat || '#141826';
    _skPoly(g, [
      [hx-hw*0.05,hy+hh*0.10],[hx+hw*0.08,hy-h*0.11],[hx+hw*0.32,hy-h*0.04],
      [hx+hw*0.50,hy-h*0.155],[hx+hw*0.68,hy-h*0.04],[hx+hw*0.92,hy-h*0.11],
      [hx+hw*1.05,hy+hh*0.10]
    ], hat, line, lw*0.70);
    _skFill(g, hx-hw*0.10, hy+hh*0.055, hw*1.20, h*0.040, 2, '#0a0c14');
    _skLine(g, hx-hw*0.06, hy+hh*0.08, hx+hw*1.06, hy+hh*0.08, accent, lw*0.85);
    _skCircle(g, hx+hw*0.50, hy-h*0.028, w*0.065, '#e8e2d0');
    _skLine(g, hx+hw*0.47, hy-h*0.030, hx+hw*0.53, hy-h*0.030, '#1a1a24', lw*0.6);
    _skFill(g, hx+hw*0.17, eyeY-eyeY*0.0-hh*0.100, hw*0.24, hh*0.20, hh*0.07, '#111118');
    _skLine(g, hx+hw*0.14, eyeY-hh*0.095, hx+hw*0.42, eyeY+hh*0.090, '#111118', Math.max(1.4, lw*0.85));
    _skCircle(g, hx-hw*0.02, hy+hh*0.63, Math.max(1.4, w*0.027), accent);
    _skCircle(g, hx-hw*0.02, hy+hh*0.63, Math.max(0.8, w*0.012), '#fff3a8');
  } else if(sc.accessory === 'samurai'){
    const armor = sc.armor || '#8f1d26';
    const trim = sc.trim || '#ffd166';
    _skFill(g, hx-w*0.07, hy-h*0.075, hw+w*0.14, h*0.075, h*0.025, armor);
    _skStroke(g, hx-w*0.07, hy-h*0.075, hw+w*0.14, h*0.075, h*0.025, line, lw*0.7);
    _skFill(g, hx-w*0.11, hy+hh*0.12, w*0.17, hh*0.58, w*0.025, armor);
    _skFill(g, hx+hw-w*0.06, hy+hh*0.12, w*0.17, hh*0.58, w*0.025, armor);
    _skLine(g, hx-w*0.10, hy+hh*0.30, hx-w*0.01, hy+hh*0.30, trim, lw*0.7);
    _skLine(g, hx-hw*0.10, hy+hh*0.30, hx+hw+w*0.01, hy+hh*0.30, trim, lw*0.7);
    _skLine(g, hx-w*0.10, hy+hh*0.52, hx-w*0.01, hy+hh*0.52, trim, lw*0.7);
    _skLine(g, hx+hw+w*0.01, hy+hh*0.52, hx+hw+w*0.10, hy+hh*0.52, trim, lw*0.7);
    _skFill(g, hx+hw*0.18, hy+hh*0.63, hw*0.64, hh*0.25, hh*0.075, '#20242e');
    _skStroke(g, hx+hw*0.18, hy+hh*0.63, hw*0.64, hh*0.25, hh*0.075, trim, lw*0.55);
    _skLine(g, hx+hw*0.23, hy+hh*0.70, hx+hw*0.77, hy+hh*0.70, trim, lw*0.65);
    for(let i=0; i<4; i++) _skLine(g, hx+hw*(0.33+i*0.11), hy+hh*0.72, hx+hw*(0.33+i*0.11), hy+hh*0.84, '#68707e', Math.max(1, lw*0.55));
    _skFill(g, hx+hw*0.25, hy+hh*0.82, hw*0.50, hh*0.035, 1, '#11141b');
    _skCircle(g, hx+hw*0.12, hy+hh*0.80, Math.max(1, w*0.018), trim);
    _skCircle(g, hx+hw*0.88, hy+hh*0.80, Math.max(1, w*0.018), trim);
    _skPoly(g, [[hx+hw*0.50,hy-h*0.220],[hx+hw*0.64,hy-h*0.090],[hx+hw*0.36,hy-h*0.090]], trim, line, lw*0.6);
    _skFill(g, hx+hw*0.24, hy-h*0.055, hw*0.52, h*0.022, 1, trim);
  } else if(sc.accessory === 'wizard'){
    const hat = sc.hat || '#3b2a6b';
    _skFill(g, hx-hw*0.12, hy-h*0.045, hw*1.24, h*0.060, h*0.020, hat);
    _skStroke(g, hx-hw*0.12, hy-h*0.045, hw*1.24, h*0.060, h*0.020, line, lw*0.65);
    _skPoly(g, [
      [hx+hw*0.18,hy-h*0.035],[hx+hw*0.40,hy-h*0.215],
      [hx+hw*0.55,hy-h*0.330],[hx+hw*0.64,hy-h*0.095],[hx+hw*0.82,hy-h*0.035]
    ], hat, line, lw*0.70);
    _skFill(g, hx+hw*0.16, hy-h*0.075, hw*0.68, h*0.038, 1, accent);
    for(let i=0; i<4; i++){
      const sx = hx+hw*(0.26+i*0.16), sy = hy-h*(0.10+((i%2)*0.035));
      _skLine(g, sx-w*0.018, sy, sx+w*0.018, sy, '#fff3a8', Math.max(1, lw*0.55));
      _skLine(g, sx, sy-w*0.018, sx, sy+w*0.018, '#fff3a8', Math.max(1, lw*0.55));
    }
  } else if(sc.accessory === 'cowboy'){
    const hat = sc.hat || '#8a5a2b';
    _skFill(g, hx-hw*0.18, hy+hh*0.015, hw*1.36, h*0.052, h*0.020, hat);
    _skStroke(g, hx-hw*0.18, hy+hh*0.015, hw*1.36, h*0.052, h*0.020, line, lw*0.65);
    _skFill(g, hx+hw*0.12, hy-h*0.105, hw*0.76, h*0.135, h*0.030, hat);
    _skFill(g, hx+hw*0.10, hy-h*0.010, hw*0.80, h*0.030, 1, accent);
    _skLine(g, hx+hw*0.15, hy-h*0.020, hx+hw*0.85, hy-h*0.020, 'rgba(255,255,255,.20)', Math.max(1, lw*0.55));
    _skLine(g, hx+hw*0.28, hy-h*0.080, hx+hw*0.28, hy+h*0.020, 'rgba(0,0,0,.16)', lw*0.55);
    _skLine(g, hx+hw*0.72, hy-h*0.080, hx+hw*0.72, hy+h*0.020, 'rgba(0,0,0,.16)', lw*0.55);
  } else if(sc.accessory === 'beanie'){
    const knit = sc.beanie || '#b6ff3d';
    _skFill(g, hx-w*0.03, hy-h*0.075, hw+w*0.06, h*0.115, h*0.045, knit);
    _skFill(g, hx-w*0.04, hy-h*0.005, hw+w*0.08, h*0.055, h*0.020, _skShade(knit, -24));
    _skStroke(g, hx-w*0.03, hy-h*0.075, hw+w*0.06, h*0.115, h*0.045, line, lw*0.65);
    _skCircle(g, hx+hw*0.50, hy-h*0.105, w*0.070, knit);
    _skCircle(g, hx+hw*0.50, hy-h*0.105, w*0.040, _skShade(knit, 22));
    for(let i=0; i<3; i++) _skLine(g, hx+hw*(0.24+i*0.22), hy-h*0.060, hx+hw*(0.24+i*0.22), hy+h*0.020, 'rgba(0,0,0,.14)', Math.max(1, lw*0.50));
  } else if(sc.accessory === 'ghost'){
    g.save();
    g.globalAlpha = 0.18;
    _skCircle(g, hx+hw*0.50, hy+hh*0.70, hw*0.82, sc.glow || '#b9c6ff');
    g.restore();
    _skCircle(g, hx-w*0.03, hy+hh*0.38, w*0.034, 'rgba(230,237,255,.55)');
    _skCircle(g, hx+hw+w*0.03, hy+hh*0.58, w*0.030, 'rgba(230,237,255,.45)');
    _skCircle(g, hx+hw*0.30, hy-hh*0.06, w*0.028, 'rgba(230,237,255,.38)');
  }
}

function drawChar(x, y, w, h, opt){
  opt = opt || {};
  const t = opt.t || 0;
  const run = !!opt.run;
  const jumping = !!opt.jumping;
  const g = opt.ctx || ctx;
  const baseSkin = Object.assign({}, CHAR_SKIN_DEFAULT, { beard:false });
  let sc = baseSkin;
  try{
    if(opt.skin) sc = Object.assign({}, baseSkin, opt.skin);
    else if(window.SkinStore && SkinStore.charSkin) sc = Object.assign({}, baseSkin, SkinStore.charSkin().colors || {});
  }catch(e){}

  const outfit = sc.outfit || 'jacket';
  const isGhost = outfit === 'ghost' || sc.accessory === 'ghost';
  const isRobot = outfit === 'robot' || sc.robot;
  const skin = sc.skin || '#f0bd85';
  const hair = sc.hair || '#4a2c17';
  const jacket = sc.jacket || '#f2901e';
  const jacket2 = sc.jacket2 || _skShade(jacket, -28);
  const shirt = sc.shirt || '#2f6fd0';
  const pants = sc.pants || '#1e2e5c';
  const shoes = sc.shoes || '#12131c';
  const accent = sc.accent || '#ffd166';
  const line = 'rgba(24,16,26,.55)';
  const lw = Math.max(1, w * 0.016);

  const bob = run ? Math.sin(t*16)*1.2 : 0;
  const oy = y + bob;
  const headW = w*0.64, headH = h*0.38;
  const hx = x + (w - headW)/2, hy = oy + h*0.01;
  const torsoY = oy + h*0.36, torsoH = h*0.30;
  const legTop = oy + h*0.64;
  const legLen = jumping ? h*0.11 : h*0.23;
  const swing = run ? Math.sin(t*15)*w*0.055 : 0;
  const armSwing = run ? Math.sin(t*15 + Math.PI)*2.2 : 0;

  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';

  // sombra no chão
  if(!isGhost){
    g.fillStyle = 'rgba(0,0,0,.24)';
    g.beginPath();
    g.ellipse(x + w*0.50, y + h + 2, w*0.50, Math.max(3, h*0.028), 0, 0, Math.PI*2);
    g.fill();
  }

  const drawLeg = (lx) => {
    const shorts = !!sc.shorts || outfit === 'gym';
    const pantsH = shorts ? legLen*0.52 : legLen;
    _skFill(g, lx, legTop, w*0.19, pantsH, w*0.055, pants);
    _skStroke(g, lx, legTop, w*0.19, pantsH, w*0.055, line, lw*0.65);
    if(shorts){
      _skFill(g, lx + w*0.05, legTop + pantsH - h*0.004, w*0.12, legLen - pantsH + h*0.006, w*0.035, skin);
    }
    _skFill(g, lx - w*0.03, legTop + legLen - h*0.035, w*0.25, h*0.052, h*0.020, shoes);
  };

  if(isGhost){
    // cauda ondulada simples
    g.globalAlpha = 0.86;
    _skPoly(g, [
      [x+w*0.16, torsoY], [x+w*0.84, torsoY], [x+w*0.92, torsoY+torsoH*1.45],
      [x+w*0.76, torsoY+torsoH*1.75], [x+w*0.58, torsoY+torsoH*1.45],
      [x+w*0.42, torsoY+torsoH*1.80], [x+w*0.24, torsoY+torsoH*1.45],
      [x+w*0.08, torsoY+torsoH*1.15]
    ], jacket, line, lw*0.7);
    g.globalAlpha = 1;
  } else if(outfit === 'whale'){
    // corpo de baleia simples
    g.fillStyle = jacket;
    g.strokeStyle = line; g.lineWidth = lw;
    g.beginPath();
    g.ellipse(x + w*0.50, oy + h*0.62, w*0.48, h*0.40, 0, 0, Math.PI*2);
    g.fill(); g.stroke();
    _skFill(g, x+w*0.24, oy+h*0.72, w*0.52, h*0.16, h*0.06, shirt);
    _skCircle(g, x+w*0.50, oy+h*0.36, w*0.035, 'rgba(190,240,255,.85)');
  } else {
    drawLeg(x + w*0.28 + swing);
    drawLeg(x + w*0.53 - swing);

    // braços
    const armW = w*0.14, armH = torsoH*0.92;
    const shortSleeve = (outfit === 'tee' && sc.shortSleeves) || outfit === 'gym';
    const drawArm = (side, off) => {
      const ax = side < 0 ? x + w*0.07 : x + w*0.79;
      const ay = torsoY + off;
      const sleeveH = shortSleeve ? armH*0.46 : armH*0.78;
      _skFill(g, ax, ay, armW, sleeveH, armW*0.42, jacket);
      _skStroke(g, ax, ay, armW, sleeveH, armW*0.42, line, lw*0.6);
      _skFill(g, ax + armW*0.08, ay + sleeveH - armW*0.12, armW*0.84, armH - sleeveH + armW*0.16, armW*0.36, skin);
    };
    drawArm(-1, armSwing);
    drawArm(1, -armSwing);

    // tronco
    _skFill(g, x+w*0.17, torsoY, w*0.66, torsoH, w*0.09, jacket);
    _skStroke(g, x+w*0.17, torsoY, w*0.66, torsoH, w*0.09, line, lw*0.75);
    _skFill(g, x+w*0.455, torsoY + torsoH*0.04, w*0.09, torsoH*0.88, w*0.02, shirt);
    // lapelas simples
    _skPoly(g, [[x+w*0.40,torsoY],[x+w*0.47,torsoY],[x+w*0.47,torsoY+torsoH*0.42]], jacket2);
    _skPoly(g, [[x+w*0.60,torsoY],[x+w*0.53,torsoY],[x+w*0.53,torsoY+torsoH*0.42]], jacket2);
    // cinto
    _skFill(g, x+w*0.18, torsoY + torsoH*0.84, w*0.64, torsoH*0.13, 2, _skShade(pants, 12));
    if(outfit === 'gym' || sc.shorts){
      _skFill(g, x+w*0.30, torsoY + torsoH*0.86, w*0.40, h*0.045, 2, accent);
    }
    if(outfit === 'armor' || sc.accessory === 'knight' || sc.accessory === 'samurai'){
      _skFill(g, x+w*0.17, torsoY, w*0.66, torsoH, w*0.09, sc.armor || '#9aa6bd');
      _skFill(g, x+w*0.36, torsoY+torsoH*0.18, w*0.28, torsoH*0.30, 2, sc.trim || accent);
    }
  }

  // pescoço
  if(!isGhost && outfit !== 'whale'){
    _skFill(g, x+w*0.43, oy+h*0.335, w*0.14, h*0.06, w*0.02, _skShade(skin, -10));
  }

  // cabeça
  _skFill(g, hx, hy, headW, headH, headW*0.24, skin);
  _skStroke(g, hx, hy, headW, headH, headW*0.24, line, lw*0.7);

  // orelhas
  if(!isRobot && !isGhost){
    _skCircle(g, hx - headW*0.02, hy + headH*0.56, headW*0.075, _skShade(skin, -10));
    _skCircle(g, hx + headW*1.02, hy + headH*0.56, headW*0.075, _skShade(skin, -10));
  }

  // cabelo simples
  const hideHair = ['helmet','knight','samurai','ninja','beanie','crown','chefhat','pirate','wizard','cowboy'].indexOf(sc.accessory) >= 0 || isRobot;
  if(!hideHair && !isGhost && sc.hairStyle !== 'bald'){
    if(sc.hairStyle === 'curly'){
      _skCircle(g, hx+headW*0.16, hy+headH*0.10, headW*0.18, hair);
      _skCircle(g, hx+headW*0.40, hy+headH*0.02, headW*0.20, hair);
      _skCircle(g, hx+headW*0.66, hy+headH*0.03, headW*0.19, hair);
      _skCircle(g, hx+headW*0.88, hy+headH*0.12, headW*0.17, hair);
    } else if(sc.hairStyle === 'long'){
      _skFill(g, hx - headW*0.04, hy + headH*0.05, headW*1.08, headH*0.26, headH*0.12, hair);
      _skFill(g, hx - headW*0.03, hy + headH*0.18, headW*0.14, headH*0.72, headW*0.05, hair);
      _skFill(g, hx + headW*0.89, hy + headH*0.18, headW*0.14, headH*0.72, headW*0.05, hair);
    } else if(sc.hairStyle === 'spiky'){
      _skFill(g, hx, hy, headW, headH*0.22, headH*0.10, hair);
      for(let i=0;i<5;i++){
        const px = hx + headW*(0.12 + i*0.19);
        _skPoly(g, [[px-headW*0.08,hy+headH*0.12],[px, hy-headH*0.14],[px+headW*0.09,hy+headH*0.12]], hair);
      }
    } else {
      _skFill(g, hx, hy, headW, headH*0.26, headH*0.11, hair);
      _skFill(g, hx - headW*0.02, hy + headH*0.10, headW*0.12, headH*0.26, headH*0.05, hair);
      _skFill(g, hx + headW*0.90, hy + headH*0.10, headW*0.12, headH*0.26, headH*0.05, hair);
    }
  }

  // rosto
  const eyeY = hy + headH*0.54;
  if(isRobot){
    _skFill(g, hx + headW*0.12, eyeY - headH*0.12, headW*0.76, headH*0.24, headH*0.10, '#151b2b');
    _skCircle(g, hx + headW*0.34, eyeY, headW*0.07, sc.eye || '#00e0ff');
    _skCircle(g, hx + headW*0.66, eyeY, headW*0.07, sc.eye || '#00e0ff');
  } else {
    const eyeCol = sc.eye || '#1a1a24';
    _skCircle(g, hx + headW*0.34, eyeY, headW*0.075, eyeCol);
    _skCircle(g, hx + headW*0.66, eyeY, headW*0.075, eyeCol);
    _skCircle(g, hx + headW*0.32, eyeY - headW*0.018, headW*0.022, 'rgba(255,255,255,.85)');
    _skCircle(g, hx + headW*0.64, eyeY - headW*0.018, headW*0.022, 'rgba(255,255,255,.85)');
    // sobrancelhas
    _skLine(g, hx + headW*0.26, eyeY - headH*0.13, hx + headW*0.42, eyeY - headH*0.11, _skShade(hair, 8), Math.max(1, lw*0.9));
    _skLine(g, hx + headW*0.58, eyeY - headH*0.11, hx + headW*0.74, eyeY - headH*0.13, _skShade(hair, 8), Math.max(1, lw*0.9));
    // nariz e boca
    _skLine(g, hx + headW*0.50, eyeY + headH*0.03, hx + headW*0.50, eyeY + headH*0.13, 'rgba(30,20,20,.22)', Math.max(1, lw*0.6));
    _skLine(g, hx + headW*0.38, eyeY + headH*0.24, hx + headW*0.62, eyeY + headH*0.24, 'rgba(40,20,24,.55)', Math.max(1, lw*0.8));
    // barba apenas no Tião Clássico
    if(sc.beard){
      _skFill(g, hx + headW*0.16, hy + headH*0.66, headW*0.68, headH*0.30, headH*0.14, hair);
      _skFill(g, hx + headW*0.34, hy + headH*0.78, headW*0.32, headH*0.14, headH*0.07, _skShade(hair, 16));
    }
  }

  // acessórios simples
  const acc = sc.accessory;
  if(acc === 'ninja'){
    _skFill(g, hx + headW*0.04, hy + headH*0.38, headW*0.92, headH*0.30, headH*0.08, jacket2);
    _skFill(g, hx - headW*0.08, hy + headH*0.34, headW*1.16, headH*0.14, headH*0.05, accent);
  } else if(acc === 'helmet'){
    g.strokeStyle = 'rgba(210,240,255,.85)'; g.lineWidth = lw*1.1;
    g.beginPath(); g.arc(hx+headW*0.5, hy+headH*0.5, headW*0.66, 0, Math.PI*2); g.stroke();
    _skFill(g, hx+headW*0.08, hy+headH*0.86, headW*0.84, headH*0.12, headH*0.05, '#c9d4e8');
  } else if(acc === 'knight'){
    _skFill(g, hx-headW*0.03, hy-headH*0.04, headW*1.06, headH*0.52, headH*0.10, '#9aa6bd');
    _skFill(g, hx+headW*0.16, hy+headH*0.30, headW*0.68, headH*0.14, 2, '#151b2b');
    _skFill(g, hx+headW*0.46, hy-headH*0.30, headW*0.08, headH*0.30, 2, '#ff3d5e');
  } else if(acc === 'samurai'){
    _skFill(g, hx-headW*0.05, hy-headH*0.04, headW*1.10, headH*0.44, headH*0.10, sc.armor || '#8f1d26');
    _skPoly(g, [[hx+headW*0.42,hy-headH*0.04],[hx+headW*0.50,hy-headH*0.34],[hx+headW*0.58,hy-headH*0.04]], sc.trim || '#ffd166');
    _skFill(g, hx+headW*0.12, hy+headH*0.40, headW*0.76, headH*0.18, 2, '#1a1a24');
  } else if(acc === 'crown'){
    _skFill(g, hx+headW*0.18, hy-headH*0.16, headW*0.64, headH*0.18, 2, '#ffd166');
    _skPoly(g, [[hx+headW*0.18,hy-headH*0.14],[hx+headW*0.28,hy-headH*0.32],[hx+headW*0.38,hy-headH*0.14]], '#ffd166');
    _skPoly(g, [[hx+headW*0.42,hy-headH*0.14],[hx+headW*0.50,hy-headH*0.36],[hx+headW*0.58,hy-headH*0.14]], '#ffd166');
    _skPoly(g, [[hx+headW*0.62,hy-headH*0.14],[hx+headW*0.72,hy-headH*0.32],[hx+headW*0.82,hy-headH*0.14]], '#ffd166');
  } else if(acc === 'antenna'){
    _skLine(g, hx+headW*0.50, hy, hx+headW*0.50, hy-headH*0.28, '#9aa0c0', lw);
    _skCircle(g, hx+headW*0.50, hy-headH*0.30, headW*0.08, accent);
  } else if(acc === 'phones'){
    g.strokeStyle = '#00e0ff'; g.lineWidth = lw*1.5;
    g.beginPath(); g.arc(hx+headW*0.5, hy+headH*0.42, headW*0.68, Math.PI*1.08, Math.PI*1.92); g.stroke();
    _skFill(g, hx-headW*0.10, hy+headH*0.36, headW*0.20, headH*0.30, headH*0.08, '#7c5cff');
    _skFill(g, hx+headW*0.90, hy+headH*0.36, headW*0.20, headH*0.30, headH*0.08, '#7c5cff');
  } else if(acc === 'pirate'){
    _skFill(g, hx-headW*0.12, hy+headH*0.02, headW*1.24, headH*0.14, 3, sc.hat || '#141826');
    _skPoly(g, [[hx+headW*0.06,hy+headH*0.06],[hx+headW*0.50,hy-headH*0.24],[hx+headW*0.94,hy+headH*0.06]], sc.hat || '#141826');
    _skFill(g, hx+headW*0.54, hy+headH*0.42, headW*0.28, headH*0.16, 3, '#101018');
  } else if(acc === 'cowboy'){
    _skFill(g, hx-headW*0.22, hy+headH*0.02, headW*1.44, headH*0.12, 3, sc.hat || '#8a5a2b');
    _skFill(g, hx+headW*0.12, hy-headH*0.18, headW*0.76, headH*0.24, headH*0.08, sc.hat || '#8a5a2b');
  } else if(acc === 'wizard'){
    _skPoly(g, [[hx+headW*0.08,hy+headH*0.04],[hx+headW*0.50,hy-headH*0.52],[hx+headW*0.92,hy+headH*0.04]], sc.hat || '#3b2a6b');
    _skFill(g, hx-headW*0.06, hy+headH*0.00, headW*1.12, headH*0.12, 3, sc.hat || '#3b2a6b');
    _skCircle(g, hx+headW*0.48, hy-headH*0.14, headW*0.05, accent);
  } else if(acc === 'beanie'){
    _skFill(g, hx-headW*0.02, hy-headH*0.06, headW*1.04, headH*0.30, headH*0.12, sc.beanie || accent);
    _skCircle(g, hx+headW*0.50, hy-headH*0.14, headW*0.08, sc.beanie || accent);
  } else if(acc === 'chefhat'){
    _skCircle(g, hx+headW*0.30, hy-headH*0.10, headW*0.20, '#fbfbf5');
    _skCircle(g, hx+headW*0.50, hy-headH*0.18, headW*0.23, '#fbfbf5');
    _skCircle(g, hx+headW*0.70, hy-headH*0.10, headW*0.20, '#fbfbf5');
    _skFill(g, hx+headW*0.14, hy-headH*0.08, headW*0.72, headH*0.16, 3, '#fbfbf5');
  } else if(acc === 'cap' || acc === 'capBack'){
    _skFill(g, hx-headW*0.02, hy-headH*0.06, headW*1.04, headH*0.24, headH*0.09, sc.cap || '#e02f2f');
    _skFill(g, hx+(sc.accessory==='capBack' ? headW*0.74 : -headW*0.22), hy+headH*0.12, headW*0.48, headH*0.08, 2, _skShade(sc.cap || '#e02f2f', -24));
  } else if(acc === 'headband'){
    _skFill(g, hx-headW*0.02, hy+headH*0.30, headW*1.04, headH*0.12, 2, accent);
  } else if(acc === 'curls'){
    _skCircle(g, hx+headW*0.18, hy+headH*0.10, headW*0.18, hair);
    _skCircle(g, hx+headW*0.42, hy+headH*0.02, headW*0.20, hair);
    _skCircle(g, hx+headW*0.68, hy+headH*0.04, headW*0.19, hair);
    _skCircle(g, hx+headW*0.88, hy+headH*0.14, headW*0.16, hair);
  }

  // contorno final suave
  _skStroke(g, hx, hy, headW, headH, headW*0.24, 'rgba(20,13,22,.28)', lw*0.5);
  g.restore();
}

/* A prévia da loja usa o mesmo desenho do jogo, em resolução 2x. */
function charPreviewHTML(s){
  const cv = document.createElement('canvas');
  cv.width = 208;
  cv.height = 264;
  const c = cv.getContext('2d');
  drawChar(30, 68, 148, 172, { skin: s.colors, ctx: c, preview: true });
  return `<div class="skin-preview"><img alt="" src="${cv.toDataURL()}"></div>`;
}
