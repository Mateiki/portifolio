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

// Contato
const rotulos = { email: "Enviar e-mail", github: "GitHub", linkedin: "LinkedIn", curriculo: "Baixar currículo" };
Object.entries(rotulos).forEach(([chave, rotulo]) => {
  const valor = DADOS.contato[chave];
  if (!valor) return;
  const li = criar("li");
  li.append(link(rotulo, chave === "email" ? `mailto:${valor}` : valor, "botao"));
  document.getElementById("links-contato").append(li);
});
