// Tela do IronFlow mostrada no celular 3D. Segue o tema escuro, as medidas (em dp) e os textos do app.
function desenharTelaIronflow() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 2048;
  const x = c.getContext("2d");
  const L = 360, A = 772;
  x.scale(c.width / L, c.height / A);

  const cor = {
    fundo: "#0e1214", cartao: "#151c1f", borda: "#243034", texto: "#e1e6e8",
    suave: "#b9c4c7", teal: "#5fd4dc", sobreTeal: "#00363b", ambar: "#ffb95c",
  };
  const titulo = "'Roboto Condensed', 'Arial Narrow', sans-serif";
  const corpo = "Roboto, Arial, sans-serif";
  const caixa = (px, py, w, h, r) => { x.beginPath(); x.roundRect(px, py, w, h, r); };
  const escrever = (t, px, py, fonte, fill) => {
    x.font = fonte; x.fillStyle = fill; x.fillText(t, px, py);
    return px + x.measureText(t).width;
  };
  const icone = (d, px, py, fill, girar) => {
    x.save();
    x.translate(px, py);
    if (girar) { x.translate(24, 24); x.rotate(Math.PI); }
    x.fillStyle = fill;
    x.fill(new Path2D(d));
    x.restore();
  };
  const VOLTAR = "M20,11H7.83l5.59,-5.59L12,4l-8,8 8,8 1.41,-1.41L7.83,13H20v-2z";
  const MAIS = "M19,13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z";
  const MENU = "M12,8c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM12,10c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2zM12,16c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2z";
  const SETA = "M16.59,8.59L12,13.17 7.41,8.59 6,10l6,6 6,-6z";
  const ALCA = "M20,9H4v2h16V9zM4,15h16v-2H4v2z";

  caixa(0, 0, L, A, 30);
  x.clip();
  x.fillStyle = cor.fundo;
  x.fillRect(0, 0, L, A);

  // Barra de status e topo
  escrever("9:41", 26, 27, `500 14px ${corpo}`, cor.texto);
  x.fillStyle = "#000";
  x.beginPath(); x.arc(L / 2, 21, 8, 0, 7); x.fill();
  x.fillStyle = cor.texto;
  caixa(312, 15, 21, 11, 3); x.fill();
  icone(VOLTAR, 16, 56, cor.texto);
  escrever("ABC Hipertrofia", 56, 76, `700 24px ${titulo}`, cor.texto);
  icone(MENU, 320, 56, cor.texto);

  const cartao = (y, h, nome, resumo, progresso, aberto) => {
    caixa(16, y, 328, h, 12);
    x.fillStyle = cor.cartao; x.fill();
    x.strokeStyle = cor.borda; x.lineWidth = 1; x.stroke();
    escrever(nome, 32, y + 29, `700 22px ${titulo}`, cor.texto);
    const fim = escrever(resumo + " · ", 32, y + 50, `400 14px ${corpo}`, cor.suave);
    escrever(progresso, fim, y + 50, `400 14px ${corpo}`, aberto ? cor.ambar : cor.suave);
    icone(SETA, 268, y + 20, cor.suave, aberto);
    icone(ALCA, 304, y + 20, cor.suave);
  };
  const linha = (px, y) => { x.fillStyle = cor.borda; x.fillRect(px, y, 344 - px, 1); };

  const exercicios = [
    ["Supino reto com barra", "3 × 8 · 60 kg"],
    ["Crucifixo com halteres", "3 × 10 · 14 kg"],
    ["Desenvolvimento com halteres", "3 × 8 · 18 kg"],
    ["Tríceps na polia", "3 × 12 · 25 kg"],
  ];
  cartao(104, 356, "Treino A", "4 exercícios", "3/3 treinos", true);
  exercicios.forEach(([nome, alvo], i) => {
    const y = 168 + i * 60;
    linha(i ? 32 : 16, y);
    escrever(nome, 32, y + 26, `600 17px ${titulo}`, cor.texto);
    escrever(alvo, 32, y + 46, `400 14px ${corpo}`, cor.suave);
    icone(ALCA, 304, y + 18, cor.suave);
  });
  icone(MAIS, 28, 416, cor.teal);
  escrever("Adicionar exercício", 58, 433, `500 14px ${corpo}`, cor.teal);
  cartao(472, 64, "Treino B", "5 exercícios", "1/3 treinos", false);
  cartao(548, 64, "Treino C", "4 exercícios", "2/3 treinos", false);

  // Botão principal
  caixa(168, 672, 176, 56, 16);
  x.fillStyle = cor.teal; x.fill();
  icone(MAIS, 184, 688, cor.sobreTeal);
  escrever("Adicionar dia", 220, 705, `500 15px ${corpo}`, cor.sobreTeal);
  caixa(126, 755, 108, 4, 2);
  x.fillStyle = cor.suave; x.fill();
  return c;
}
