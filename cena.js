// Cena 3D: um único sistema de partículas que muda de forma conforme a rolagem.
(() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tela = document.getElementById("cena");
  const carregando = document.getElementById("carregando");
  const capitulo = document.getElementById("capitulo");
  const secoes = [...document.querySelectorAll("[data-forma]")];
  const gl = tela.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) {
    carregando.remove();
    document.body.classList.add("sem-3d", "pronto");
    return;
  }

  const N = innerWidth < 760 ? 12000 : 26000;
  const POEIRA = Math.floor(N * 0.05);
  const { sin, cos, PI, sqrt, random, floor, min, max, abs } = Math;
  const entre = (a, b) => a + random() * (b - a);
  const gauss = () => (random() + random() + random() - 1.5) / 1.5;
  const direcao = () => {
    const z = entre(-1, 1), a = entre(0, 2 * PI), r = sqrt(1 - z * z);
    return [r * cos(a), r * sin(a), z];
  };

  // ---- Formas: cada função devolve [x, y, z, brilho] para uma partícula ----

  // Celular: moldura em volta da tela, laterais, costas e botões
  const TELA = { x: 0.94, y: 2.016, z: 0.105 }; // metade da largura e da altura, e profundidade
  const moldura = (folga) => {
    const w = TELA.x + folga, h = TELA.y + folga, r = 0.17 + folga;
    const reto = [2 * (h - r), 2 * (w - r)], canto = PI * r / 2;
    let s = random() * 2 * (reto[0] + reto[1] + 2 * canto);
    const sx = random() < 0.5 ? -1 : 1, sy = random() < 0.5 ? -1 : 1;
    s /= 2;
    if (s < reto[0]) return [sx * w, entre(r - h, h - r)];
    if (s < reto[0] + reto[1]) return [entre(r - w, w - r), sy * h];
    const a = entre(0, PI / 2);
    return [sx * (w - r + r * cos(a)), sy * (h - r + r * sin(a))];
  };
  const celular = () => {
    const s = random();
    if (s < 0.42) return [...moldura(0.035 + random() * 0.045), TELA.z, 0.12];
    if (s < 0.7) return [...moldura(0.09), entre(-TELA.z, TELA.z), 0.05];
    if (s < 0.84) return [...moldura(0.06), -TELA.z, 0.05];
    if (s < 0.87) return [TELA.x + 0.12, random() < 0.6 ? entre(0.55, 1.05) : entre(0.1, 0.35), gauss() * 0.03, 1];
    return [entre(-TELA.x, TELA.x), entre(-TELA.y, TELA.y), -TELA.z, 0];
  };

  // Coração: superfície (x² + 9/4 z² + y² - 1)³ = (x² + 9/80 z²) y³, medida a partir do centro
  const CORACAO = { escala: 0.72, y: -0.3, opacidade: 0.75 };
  const LUZ = [-0.42, 0.62, 0.66];
  const superficie = ([x, y, z]) => {
    const a = x * x + 2.25 * z * z + y * y, b = Math.cbrt((x * x + 0.1125 * z * z) * y ** 3);
    let r0 = 0, r1 = 2;
    for (let i = 0; i < 24; i++) {
      const r = (r0 + r1) / 2;
      if (a * r * r - b * r ** (5 / 3) < 1) r0 = r; else r1 = r;
    }
    const [px, py, pz] = [x * r0, y * r0, z * r0];
    const c = max(1e-6, px * px + 0.1125 * pz * pz), k = py / (3 * Math.cbrt(c) ** 2);
    const n = [2 * px * (1 - k), 2 * py - Math.cbrt(c), pz * (4.5 - 0.225 * k)];
    const l = Math.hypot(...n);
    return { r: r0, p: [px, py, pz], n: l > 1e-6 ? n.map((v) => v / l) : [0, 1, 0] };
  };
  const noCoracao = (p, folga) => [p[0] * CORACAO.escala * folga, p[1] * CORACAO.escala * folga + CORACAO.y, p[2] * CORACAO.escala * folga];
  const coracao = () => {
    for (;;) {
      const d = direcao(), { r, p, n } = superficie(d);
      // aceita mais onde a superfície é maior, para a cobertura ficar uniforme
      if (random() * 5 > r * r / max(0.2, d[0] * n[0] + d[1] * n[1] + d[2] * n[2])) continue;
      const luz = max(0, n[0] * LUZ[0] + n[1] * LUZ[1] + n[2] * LUZ[2]);
      return [...noCoracao(p, 1.015), 0.55 + 0.45 * luz];
    }
  };

  // Casa: arestas e paredes de um prisma, com o coração no centro.
  // Com `separadas`, brilho abaixo de 0.5 usa a cor da casa e acima usa a do coração.
  const contorno = [[-1.5, -1.3], [1.5, -1.3], [1.5, 0.35], [0, 1.65], [-1.5, 0.35]];
  const casa = () => {
    if (random() < 0.24) return coracao();
    const i = floor(random() * 5), a = contorno[i], b = contorno[(i + 1) % 5], t = random();
    const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, tipo = random();
    if (tipo < 0.6) return [x + gauss() * 0.02, y + gauss() * 0.02, random() < 0.5 ? -1 : 1, 0.4];
    if (tipo < 0.8) return [a[0] + gauss() * 0.02, a[1] + gauss() * 0.02, entre(-1, 1), 0.4];
    return [x, y, entre(-1, 1), 0.2];
  };

  // Bandeira: o texto é desenhado num canvas e vira densidade de partículas
  const letras = (() => {
    const c = document.createElement("canvas");
    c.width = 300; c.height = 180;
    const x = c.getContext("2d");
    x.font = "800 92px 'Red Hat Display', Arial, sans-serif";
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText("CTF", 150, 94, 260);
    const px = x.getImageData(0, 0, 300, 180).data, pontos = [];
    for (let i = 0; i < 300 * 180; i++) if (px[i * 4 + 3] > 128) pontos.push([i % 300, floor(i / 300)]);
    return pontos;
  })();
  const bandeira = () => {
    const s = random();
    if (s < 0.1) {
      const a = entre(0, 2 * PI);
      return [-1.6 + 0.045 * cos(a), entre(-2.3, 1.75), 0.045 * sin(a), 0.6];
    }
    if (s < 0.5) {
      const [px, py] = letras[floor(random() * letras.length)];
      return [-1.55 + (px + random()) / 300 * 3.2, 1.65 - (py + random()) / 180 * 1.92, 0, 1];
    }
    if (s < 0.62) {
      const horizontal = random() < 0.65;
      return horizontal
        ? [entre(-1.55, 1.65), random() < 0.5 ? 1.65 : -0.27, 0, 0.7]
        : [1.65, entre(-0.27, 1.65), 0, 0.7];
    }
    return [entre(-1.55, 1.65), entre(-0.27, 1.65), 0, 0];
  };

  const FORMAS = {
    galaxia: {
      cores: [[0.12, 0.72, 0.42], [0.82, 0.95, 0.36]],
      ponto: () => {
        if (random() < 0.12) {
          const d = direcao(), r = 0.5 * random() ** 1.6;
          return [d[0] * r, d[1] * r * 0.6, d[2] * r, 0.9];
        }
        const r = 0.25 + 3.3 * random() ** 0.75, braco = floor(random() * 5);
        const a = braco * 2 * PI / 5 + r * 1.35 + gauss() * (random() < 0.35 ? 1.1 : 0.42);
        return [r * cos(a), gauss() * 0.16 * (1.2 - r / 4), r * sin(a), random() ** 1.5];
      },
      pose: (t) => ({ ry: t * 0.12, rx: 0.58, rz: -0.14, y: -0.45 }),
    },
    esfera: {
      cores: [[0.2, 0.82, 0.55], [0.75, 1, 0.88]],
      ponto: () => {
        const s = random();
        if (s < 0.1) { const d = direcao(), r = 0.28 * random(); return d.map((v) => v * r).concat(1); }
        if (s < 0.3) {
          const a = entre(0, 2 * PI), r = [0.65, 0.9, 1.15][floor(random() * 3)] + gauss() * 0.02;
          return [r * cos(a), gauss() * 0.02, r * sin(a), 0.2];
        }
        const d = direcao(), r = entre(1.7, 2.15);
        return [d[0] * r, d[1] * r, d[2] * r, random()];
      },
      pose: (t) => ({ ry: t * 0.16, rx: 0.5, y: -0.1 }),
    },
    celular: {
      cores: [[0.2, 0.62, 0.66], [1, 0.72, 0.36]],
      tela: true,
      ponto: celular,
      pose: (t) => ({ ry: -0.38 + sin(t * 0.45) * 0.26, rx: 0.08 + sin(t * 0.37) * 0.04, rz: -0.05, lado: true }),
    },
    casa: {
      cores: [[0.58, 0.79, 1], [1, 0.1, 0.14].map((v) => v * CORACAO.opacidade)],
      separadas: true,
      coracao: true,
      ponto: casa,
      pose: (t) => ({ ry: -0.45 + sin(t * 0.4) * 0.4, rx: 0.16, lado: true }),
    },
    bandeira: {
      cores: [[0.08, 0.5, 0.42], [0.62, 1, 0.9]],
      onda: 1,
      ponto: bandeira,
      pose: (t) => ({ ry: -0.3 + sin(t * 0.3) * 0.2, rx: 0.05, y: 0.15, lado: true }),
    },
    terreno: {
      cores: [[0.12, 0.5, 0.34], [0.7, 1, 0.72]],
      onda: 2,
      ponto: () => [entre(-9, 9), 0, entre(-9, 5), random() ** 2],
      pose: () => ({ rx: 0.16, y: -1.5 }),
    },
    anel: {
      cores: [[0.1, 0.75, 0.45], [0.75, 1, 0.8]],
      ponto: () => {
        const a = entre(0, 2 * PI), b = entre(0, 2 * PI), r = 0.13 * random() ** 1.5;
        return [(2.35 + r * cos(b)) * cos(a), (2.35 + r * cos(b)) * sin(a), r * sin(b), random()];
      },
      pose: (t) => ({ rz: t * 0.2, rx: sin(t * 0.4) * 0.18, ry: cos(t * 0.33) * 0.22 }),
    },
  };

  // ---- WebGL ----
  const vert = `
    attribute vec4 aA, aB, aR;
    uniform mat4 uMA, uMB, uP;
    uniform vec3 uA0, uA1, uB0, uB1;
    uniform vec2 uOnda, uGiro, uSep;
    uniform float uT, uTempo, uNasce, uTam, uCalmo;
    varying vec3 vCor; varying float vA;
    vec3 mover(vec3 p, float m) {
      if (m > 0.5 && m < 1.5) {
        float k = clamp((p.x + 1.55) / 3.2, 0.0, 1.0);
        p.z += sin(p.x * 2.3 - uTempo * 2.4 + p.y * 0.5) * 0.3 * k;
        p.y += sin(p.x * 1.6 - uTempo * 1.9) * 0.07 * k;
      } else if (m > 1.5) {
        p.y += sin(p.x * 0.75 + uTempo * 0.45) * 0.38 + sin(p.z * 0.95 + p.x * 0.35 - uTempo * 0.35) * 0.34
             + sin(p.x * 1.9 - p.z * 1.3) * 0.12;
      }
      return p;
    }
    vec4 tinta(vec3 c0, vec3 c1, float b, float sep) {
      if (sep < 0.5) return vec4(mix(c0, c1, b), 0.38 + b * 0.5);
      return vec4(b < 0.5 ? c0 * b * 2.0 : c1 * (b * 2.0 - 1.0), 0.85);
    }
    void main() {
      bool poeira = aA.w < 0.0;
      float t = smoothstep(aR.w * 0.35, 0.65 + aR.w * 0.35, uT);
      vec3 a = poeira ? aA.xyz : (uMA * vec4(mover(aA.xyz, uOnda.x), 1.0)).xyz;
      vec3 b = poeira ? aB.xyz : (uMB * vec4(mover(aB.xyz, uOnda.y), 1.0)).xyz;
      vec3 p = mix(a, b, t);
      float voo = sin(3.14159 * t) * (1.0 - uCalmo);
      p += aR.xyz * voo * 2.4;
      p.z += voo * (1.0 + aR.w * 4.5);
      float n = smoothstep(aR.w * 0.4, 0.6 + aR.w * 0.4, uNasce);
      p = p * n + aR.xyz * (0.04 + sin(3.14159 * n) * 1.6);
      float cy = cos(uGiro.x), sy = sin(uGiro.x), cx = cos(uGiro.y), sx = sin(uGiro.y);
      p.xz = mat2(cy, -sy, sy, cy) * p.xz;
      p.yz = mat2(cx, sx, -sx, cx) * p.yz;
      p.z -= 7.0;
      gl_Position = uP * vec4(p, 1.0);
      float d = max(-p.z, 0.05);
      gl_PointSize = clamp(uTam * (0.55 + aR.w * aR.w * 1.5) / d, 1.0, uTam * 1.1);
      vec4 cor = mix(tinta(uA0, uA1, poeira ? 0.4 : aA.w, uSep.x), tinta(uB0, uB1, poeira ? 0.4 : aB.w, uSep.y), t);
      vCor = cor.rgb;
      float pisca = 0.82 + 0.18 * sin(uTempo * (0.6 + aR.w * 2.0) + aR.x * 20.0);
      vA = cor.a * pisca * smoothstep(0.3, 1.8, d) * smoothstep(16.0, 8.0, d);
    }`;
  const frag = `
    precision mediump float;
    varying vec3 vCor; varying float vA;
    void main() {
      float r = length(gl_PointCoord - 0.5) * 2.0;
      gl_FragColor = vec4(vCor * vA * smoothstep(1.0, 0.25, r), 1.0);
    }`;
  const compilar = (prog, vs, fs) => [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([tipo, fonte]) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  });
  const prog = gl.createProgram();
  compilar(prog, vert, frag);
  ["aR", "aA", "aB"].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 1);

  const u = {};
  ["uMA", "uMB", "uP", "uA0", "uA1", "uB0", "uB1", "uOnda", "uGiro", "uSep", "uT", "uTempo", "uNasce", "uTam", "uCalmo"]
    .forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });

  const enviar = (dados) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW);
    return b;
  };
  const ligar = (nome, buffer) => {
    const l = gl.getAttribLocation(prog, nome);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
  };

  const sorte = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) sorte.set([...direcao(), random()], i * 4);
  ligar("aR", enviar(sorte));

  const poeira = Array.from({ length: POEIRA }, () => [entre(-8, 8), entre(-4.5, 4.5), entre(-6, 3), -1]);
  Object.values(FORMAS).forEach((f) => {
    const d = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) d.set(i < POEIRA ? poeira[i] : f.ponto(), i * 4);
    f.buffer = enviar(d);
  });

  // ---- Tela do celular: um retângulo com a imagem do app, na mesma pose das partículas ----
  const progTela = gl.createProgram();
  compilar(progTela, `
    attribute vec4 aP;
    uniform mat4 uM, uP; uniform vec2 uGiro;
    varying vec2 vUv;
    void main() {
      vUv = aP.zw;
      vec3 p = (uM * vec4(aP.xy, ${TELA.z.toFixed(3)}, 1.0)).xyz;
      float cy = cos(uGiro.x), sy = sin(uGiro.x), cx = cos(uGiro.y), sx = sin(uGiro.y);
      p.xz = mat2(cy, -sy, sy, cy) * p.xz;
      p.yz = mat2(cx, sx, -sx, cx) * p.yz;
      p.z -= 7.0;
      gl_Position = uP * vec4(p, 1.0);
    }`, `
    precision mediump float;
    varying vec2 vUv; uniform sampler2D uImg; uniform float uOp;
    void main() {
      vec4 c = texture2D(uImg, vUv);
      if (c.a < 0.5) discard;
      gl_FragColor = vec4(c.rgb * uOp, uOp);
    }`);
  gl.bindAttribLocation(progTela, 1, "aP"); // o 1 é religado a cada quadro; o 0 (aR) não pode mudar
  gl.linkProgram(progTela);
  const uTela = {};
  ["uM", "uP", "uGiro", "uOp"].forEach((n) => { uTela[n] = gl.getUniformLocation(progTela, n); });
  const { x: tx, y: ty } = TELA;
  const cantos = enviar(new Float32Array([-tx, -ty, 0, 1, tx, -ty, 1, 1, -tx, ty, 0, 0, tx, ty, 1, 0]));

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  const pintarTela = () => {
    if (typeof desenharTelaIronflow === "undefined") return; // a página do VitaCare não usa o celular
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, desenharTelaIronflow());
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  pintarTela();
  // Repinta quando as fontes do app chegarem.
  Promise.all(["700 24px 'Roboto Condensed'", "600 17px 'Roboto Condensed'", "400 14px Roboto", "500 14px Roboto"]
    .map((f) => document.fonts.load(f))).then(pintarTela, () => {});

  const mostrarTela = (m, opacidade) => {
    gl.useProgram(progTela);
    gl.bindBuffer(gl.ARRAY_BUFFER, cantos);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(uTela.uM, false, m);
    gl.uniformMatrix4fv(uTela.uP, false, projecao);
    gl.uniform2f(uTela.uGiro, giro.x, giro.y);
    gl.uniform1f(uTela.uOp, opacidade);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.depthMask(false); // as partículas respeitam a tela, mas não tapam umas às outras
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(prog);
  };

  // ---- Corpo do coração: malha iluminada que esconde o que está atrás dela ----
  const progCoracao = gl.createProgram();
  compilar(progCoracao, `
    attribute vec3 aP, aN;
    uniform mat4 uM, uP; uniform vec2 uGiro;
    varying vec3 vN, vV;
    void main() {
      vec3 p = (uM * vec4(aP, 1.0)).xyz;
      float cy = cos(uGiro.x), sy = sin(uGiro.x), cx = cos(uGiro.y), sx = sin(uGiro.y);
      mat3 g = mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx) * mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
      p = g * p;
      vN = g * (uM * vec4(aN, 0.0)).xyz;
      p.z -= 7.0;
      vV = -p;
      gl_Position = uP * vec4(p, 1.0);
    }`, `
    precision mediump float;
    varying vec3 vN, vV; uniform float uOp;
    void main() {
      vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(${LUZ.join(", ")}));
      float difusa = max(dot(n, l), 0.0), borda = pow(1.0 - max(dot(n, v), 0.0), 3.0);
      float reflexo = pow(max(dot(n, normalize(l + v)), 0.0), 40.0);
      vec3 c = vec3(0.78, 0.03, 0.07) * (0.16 + 0.84 * difusa) + vec3(0.5, 0.04, 0.08) * borda + vec3(1.0, 0.8, 0.8) * reflexo * 0.45;
      gl_FragColor = vec4(c * uOp, uOp);
    }`);
  gl.bindAttribLocation(progCoracao, 1, "aP");
  gl.bindAttribLocation(progCoracao, 2, "aN");
  gl.linkProgram(progCoracao);
  const uCor = {};
  ["uM", "uP", "uGiro", "uOp"].forEach((n) => { uCor[n] = gl.getUniformLocation(progCoracao, n); });
  const malha = (() => {
    const V = 48, H = 96, d = [];
    const vertice = (i, j) => { // polos na frente e atrás, para o contorno ficar liso
      const a = i / V * PI, b = j / H * 2 * PI;
      const { p, n } = superficie([sin(a) * sin(b), sin(a) * cos(b), cos(a)]);
      return [...noCoracao(p, 1), ...n];
    };
    const grade = Array.from({ length: V + 1 }, (_, i) => Array.from({ length: H + 1 }, (_, j) => vertice(i, j)));
    for (let i = 0; i < V; i++) for (let j = 0; j < H; j++) {
      const [a, b, c, e] = [grade[i][j], grade[i + 1][j], grade[i][j + 1], grade[i + 1][j + 1]];
      d.push(...a, ...b, ...c, ...c, ...b, ...e);
    }
    return { buffer: enviar(new Float32Array(d)), total: d.length / 6 };
  })();
  const mostrarCoracao = (m, opacidade) => {
    gl.useProgram(progCoracao);
    gl.bindBuffer(gl.ARRAY_BUFFER, malha.buffer);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(uCor.uM, false, m);
    gl.uniformMatrix4fv(uCor.uP, false, projecao);
    gl.uniform2f(uCor.uGiro, giro.x, giro.y);
    gl.uniform1f(uCor.uOp, opacidade);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.drawArrays(gl.TRIANGLES, 0, malha.total);
    gl.depthMask(false);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(prog);
  };

  // ---- Tamanho, rolagem e ponteiro ----
  let projecao, L, A, estreito, marcos = [];
  let nitidez = 1, visiveis = N; // reduzidos sozinhos se o aparelho não acompanhar
  const medir = () => {
    L = innerWidth; A = innerHeight; estreito = L < 760;
    const dpr = min(devicePixelRatio || 1, 2) * nitidez;
    tela.width = L * dpr; tela.height = A * dpr;
    gl.viewport(0, 0, tela.width, tela.height);
    const f = 1 / Math.tan(25 * PI / 180), perto = 0.1, longe = 40;
    projecao = [f * A / L, 0, 0, 0, 0, f, 0, 0, 0, 0, (longe + perto) / (perto - longe), -1, 0, 0, 2 * longe * perto / (perto - longe), 0];
    gl.uniformMatrix4fv(u.uP, false, projecao);
    gl.uniform1f(u.uTam, tela.height * (estreito ? 0.024 : 0.03));
    marcos = secoes.map((s) => {
      const topo = s.getBoundingClientRect().top + scrollY;
      return { topo, fim: topo + s.offsetHeight - A };
    });
  };
  // Cada forma fica parada enquanto a seção está presa na tela e muda na passagem para a próxima.
  const posicao = (y) => {
    for (let i = marcos.length - 1; i > 0; i--) {
      if (y >= marcos[i].topo) return i;
      if (y > marcos[i - 1].fim) return i - 1 + (y - marcos[i - 1].fim) / max(1, marcos[i].topo - marcos[i - 1].fim);
    }
    return 0;
  };

  const matriz = (forma, secao, t) => {
    const { rx = 0, ry = 0, rz = 0, y = 0, lado } = forma.pose(t);
    const largura = 7 * Math.tan(25 * PI / 180) * L / A;
    let e = 1, tx = 0, ty = y;
    if (lado) {
      if (estreito) { e = min(0.62, largura / 2.3); ty = y * e + 1.45; }
      else { e = min(1.05, largura / 4.6); tx = largura * 0.45 * (secao.classList.contains("direita") ? -1 : 1); }
    } else if (forma !== FORMAS.terreno) {
      e = forma === FORMAS.galaxia ? min(0.88, largura / 3.4) : min(1, largura / 2.6);
    }
    const [a, b, c, d, g, h] = [cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)];
    // Rz * Rx * Ry, em colunas
    const m = [
      g * c - h * b * d, h * c + g * b * d, -a * d, 0,
      -h * a, g * a, b, 0,
      g * d + h * b * c, h * d - g * b * c, a * c, 0,
    ].map((v) => v * e);
    return [...m, tx, ty, 0, 1];
  };

  const alvo = { x: 0, y: 0 }, giro = { x: 0, y: 0 };
  if (!calmo) addEventListener("pointermove", (ev) => {
    if (ev.pointerType === "touch") return;
    alvo.x = (ev.clientX / L - 0.5) * 0.35;
    alvo.y = (ev.clientY / A - 0.5) * 0.22;
  });
  addEventListener("resize", medir);
  new ResizeObserver(medir).observe(document.getElementById("conteudo"));
  medir();

  // ---- Abertura: anel de carregamento, colapso e explosão ----
  const pular = calmo || document.body.classList.contains("interna") || scrollY > A * 0.5 || location.hash.length > 1;
  const inicio = performance.now();
  const ANEL = 1100, COLAPSO = 450, NASCER = 1900;
  const circulo = carregando.querySelector("circle"), numero = carregando.querySelector("span");
  let aberto = false;
  const abrir = () => {
    if (aberto) return;
    aberto = true;
    carregando.remove();
    document.body.classList.add("pronto");
  };
  if (pular) abrir();

  // A cada 45 quadros, se a média passar de 24 ms, desenha menos partículas e pixels.
  let soma = 0, contados = 0;
  const aliviar = (ms) => {
    if (ms > 80) return; // aba oculta ou navegador limitando os quadros, não é lentidão da cena
    soma += ms;
    if (++contados < 45) return;
    if (soma / contados > 24 && visiveis > N * 0.35) {
      visiveis = floor(visiveis * 0.75);
      nitidez = max(0.6, nitidez * 0.85);
      medir();
    }
    soma = contados = 0;
  };

  let rolagem = scrollY, antes = inicio, tempo = 0;
  const folha = document.querySelector(".folha"); // conteúdo opaco: quando cobre a tela, não há o que desenhar
  const coberta = () => {
    if (!folha) return false;
    const r = folha.getBoundingClientRect();
    return r.top <= 0 && r.bottom >= A;
  };
  const quadro = (agora) => {
    if (coberta()) { antes = agora; rolagem = scrollY; requestAnimationFrame(quadro); return; }
    const dt = min(0.05, (agora - antes) / 1000);
    aliviar(agora - antes);
    antes = agora;
    if (!calmo) tempo += dt;

    let nasce = 1;
    if (!pular) {
      const p = agora - inicio;
      nasce = min(1, max(0, (p - ANEL - COLAPSO) / NASCER));
      if (nasce > 0) abrir();
      else {
        const k = min(1, p / ANEL), q = max(0, (p - ANEL) / COLAPSO);
        circulo.style.strokeDashoffset = 100 - 100 * k;
        numero.textContent = floor(k * 100);
        numero.style.opacity = 1 - q;
        carregando.firstElementChild.style.transform = `rotate(${-90 + p * 0.12}deg) scale(${1 - q * q})`;
      }
    }

    const suave = calmo ? 1 : 1 - Math.exp(-dt * 9);
    rolagem += (scrollY - rolagem) * suave;
    giro.x += (alvo.x - giro.x) * suave * 0.4;
    giro.y += (alvo.y - giro.y) * suave * 0.4;

    const pos = posicao(rolagem), i = min(floor(pos), secoes.length - 2), t = pos - i;
    const fa = FORMAS[secoes[i].dataset.forma], fb = FORMAS[secoes[i + 1].dataset.forma];
    const ma = matriz(fa, secoes[i], tempo), mb = matriz(fb, secoes[i + 1], tempo);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const presenca = (parte) => (fa[parte] ? 1 - t / 0.3 : fb[parte] ? (t - 0.7) / 0.3 : 0) * nasce;
    if (presenca("tela") > 0) mostrarTela(fa.tela ? ma : mb, presenca("tela"));
    if (presenca("coracao") > 0) mostrarCoracao(fa.coracao ? ma : mb, presenca("coracao") * CORACAO.opacidade);
    ligar("aA", fa.buffer);
    ligar("aB", fb.buffer);
    gl.uniformMatrix4fv(u.uMA, false, ma);
    gl.uniformMatrix4fv(u.uMB, false, mb);
    gl.uniform3fv(u.uA0, fa.cores[0]); gl.uniform3fv(u.uA1, fa.cores[1]);
    gl.uniform3fv(u.uB0, fb.cores[0]); gl.uniform3fv(u.uB1, fb.cores[1]);
    gl.uniform2f(u.uOnda, fa.onda || 0, fb.onda || 0);
    gl.uniform2f(u.uSep, fa.separadas ? 1 : 0, fb.separadas ? 1 : 0);
    gl.uniform2f(u.uGiro, giro.x, giro.y);
    gl.uniform1f(u.uT, t);
    gl.uniform1f(u.uTempo, tempo);
    gl.uniform1f(u.uNasce, nasce);
    gl.uniform1f(u.uCalmo, calmo ? 1 : 0);
    gl.drawArrays(gl.POINTS, 0, visiveis);
    if (presenca("coracao") > 0) { // o que está atrás do coração aparece de leve através dele
      const passa = 1 - CORACAO.opacidade;
      gl.blendColor(passa, passa, passa, 1);
      gl.blendFunc(gl.CONSTANT_COLOR, gl.ONE);
      gl.depthFunc(gl.GREATER);
      gl.drawArrays(gl.POINTS, 0, visiveis);
      gl.depthFunc(gl.LESS);
      gl.blendFunc(gl.ONE, gl.ONE);
    }
    gl.disable(gl.DEPTH_TEST);

    const nome = secoes[Math.round(pos)].dataset.titulo || "";
    if (capitulo.textContent !== nome) capitulo.textContent = nome;
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
  tela.addEventListener("webglcontextlost", () => document.body.classList.add("sem-3d"));
})();
