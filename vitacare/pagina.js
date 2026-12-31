// Abas de "Siga um requisito". Sem JavaScript, os três casos aparecem um abaixo do outro.
(() => {
  const lista = document.querySelector(".casos");
  const abas = [...lista.children];
  const mostrar = (aba, focar) => abas.forEach((a) => {
    const ativa = a === aba, caso = document.getElementById(a.getAttribute("aria-controls"));
    a.setAttribute("aria-selected", ativa);
    a.tabIndex = ativa ? 0 : -1;
    caso.setAttribute("role", "tabpanel");
    caso.hidden = !ativa;
    if (ativa && focar) a.focus();
  });
  abas.forEach((a, i) => {
    a.addEventListener("click", () => mostrar(a));
    a.addEventListener("keydown", (ev) => {
      const passo = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (passo) mostrar(abas[(i + passo + abas.length) % abas.length], true);
    });
  });
  lista.hidden = false;
  document.querySelector("#requisito").classList.add("com-abas");
  mostrar(abas[0]);
})();
