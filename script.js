// Monta o conteúdo da página a partir de dados.js.
function criar(tag, texto, classe) {
  const el = document.createElement(tag);
  if (texto) el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}

function link(texto, url, classe) {
  const a = criar("a", texto, classe);
  a.href = url;
  if (/^https?:/.test(url)) {
    a.target = "_blank";
    a.rel = "noopener";
  }
  return a;
}

document.title = `${DADOS.nome}, ${DADOS.cargo.toLowerCase()}`;
document.querySelectorAll("[data-campo]").forEach((el) => {
  el.textContent = DADOS[el.dataset.campo];
});

// Projetos: um rótulo em volta da esfera e uma cena para cada
const secaoSobre = document.getElementById("sobre");
DADOS.projetos.forEach((p) => {
  const item = criar("li");
  const rotulo = link("", `#${p.id}`);
  rotulo.append(criar("strong", p.nome), criar("span", p.tipo));
  item.append(rotulo);
  document.getElementById("orbitas").append(item);

  const secao = criar("section", "", `cena projeto ${p.lado}`);
  secao.id = p.id;
  secao.dataset.forma = p.forma;
  secao.dataset.titulo = p.nome;
  const quadro = criar("div", "", "quadro");
  const texto = criar("div", "", "texto");
  texto.append(criar("h3", p.nome), criar("p", p.resumo, "resumo"), criar("p", p.detalhe));

  if (p.tecnologias.length) {
    const tecs = criar("ul", "", "tecnologias");
    tecs.setAttribute("aria-label", "Tecnologias e práticas");
    p.tecnologias.forEach((t) => tecs.append(criar("li", t)));
    texto.append(tecs);
  }

  const links = criar("p", "", "links");
  p.links.filter((l) => l.url).forEach((l, i) => links.append(link(l.texto, l.url, i ? "" : "botao")));
  if (links.children.length) texto.append(links);

  quadro.append(texto);
  secao.append(quadro);
  secaoSobre.before(secao);
});

// Sobre e trajetória
const blocos = document.getElementById("blocos");
DADOS.sobre.forEach((s) => {
  const bloco = criar("div", "", "bloco");
  bloco.append(criar("h3", s.titulo), criar("p", s.texto));
  blocos.append(bloco);
});
if (DADOS.trajetoria.length) {
  const bloco = criar("div", "", "bloco");
  const lista = criar("ol", "", "trajetoria");
  DADOS.trajetoria.forEach((t) => {
    const li = criar("li");
    li.append(criar("strong", t.titulo), criar("span", t.local), criar("span", t.periodo));
    lista.append(li);
  });
  bloco.append(criar("h3", "Trajetória"), lista);
  blocos.append(bloco);
}

// Contato: ícones para GitHub, e-mail e LinkedIn; só aparecem os que têm valor em dados.js
const icones = {
  github: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  email: "M2.5 4h19A1.5 1.5 0 0 1 23 5.500L12 12.700 1 5.500A1.500 1.500 0 0 1 2.500 4zM1 7.900l11 7.200 11-7.200V18.500a1.500 1.500 0 0 1-1.500 1.500h-19A1.500 1.500 0 0 1 1 18.500z",
  linkedin: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.370-1.850 3.601 0 4.267 2.370 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z",
};
const rotulos = { github: "GitHub", email: "Enviar e-mail", linkedin: "LinkedIn", curriculo: "Baixar currículo" };
Object.entries(rotulos).forEach(([chave, rotulo]) => {
  const valor = DADOS.contato[chave];
  if (!valor) return;
  const li = criar("li");
  const a = link(rotulo, chave === "email" ? `mailto:${valor}` : valor, "botao");
  if (icones[chave]) {
    a.classList.add("icone");
    a.title = rotulo;
    a.setAttribute("aria-label", rotulo);
    a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icones[chave]}"/></svg>`;
  }
  li.append(a);
  document.getElementById("links-contato").append(li);
});
