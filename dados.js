// Todo o conteúdo do site está neste arquivo. Edite, salve e recarregue a página.
// O que ficar vazio ("" ou []) simplesmente não aparece no site.

const DADOS = {
  nome: "Matheus Eiki",
  cargo: "Programador",
  frase: "Construo aplicativos, sites e projetos de segurança.",

  // forma: o desenho em partículas do projeto ("celular", "casa" ou "bandeira")
  // lado: em que lado da tela fica o texto ("esquerda" ou "direita")
  projetos: [
    {
      id: "ironflow",
      nome: "IronFlow",
      tipo: "Aplicativo de academia",
      resumo: "Um aplicativo Android para montar, registrar e evoluir os treinos da academia.",
      detalhe: "Você monta sua divisão, marca os treinos no calendário e o app sugere quando subir a carga. Gratuito, sem anúncios e sem internet. Disponível na Google Play.",
      tecnologias: ["Kotlin", "Jetpack Compose", "Room", "Hilt"],
      links: [
        { texto: "Baixar na Google Play", url: "" }, // cole aqui o link da loja
        { texto: "Ver o código", url: "https://github.com/Mateiki/IronFlow" },
      ],
      forma: "celular",
      lado: "esquerda",
    },
    {
      id: "vitacare",
      nome: "VitaCare",
      tipo: "Site voluntário",
      resumo: "Um site feito para ajudar uma casa de idosos.",
      detalhe: "O foco foi praticar engenharia de requisitos: entender a necessidade de quem vai usar antes de decidir o que construir.",
      tecnologias: ["Engenharia de requisitos"],
      links: [
        { texto: "Abrir o site", url: "" },
        { texto: "Ver o código", url: "" },
      ],
      forma: "casa",
      lado: "direita",
    },
    {
      id: "oopssec",
      nome: "OopsSec Store",
      tipo: "Código aberto para CTF",
      resumo: "Uma loja virtual vulnerável de propósito, para treinar segurança capturando flags.",
      detalhe: "Sou um dos colaboradores. Entre minhas contribuições estão o limite de itens por cliente validado no servidor, a sincronização do progresso das flags e o backup antes de reiniciar o banco.",
      tecnologias: ["TypeScript", "Next.js", "React", "Prisma"],
      links: [
        { texto: "Ver o repositório", url: "https://github.com/kOaDT/oss-oopssec-store" },
        { texto: "Ver minhas contribuições", url: "https://github.com/kOaDT/oss-oopssec-store/pulls?q=is%3Apr+author%3AMateiki" },
      ],
      forma: "bandeira",
      lado: "esquerda",
    },
  ],

  // Textos que passam sobre o terreno de partículas.
  sobre: [
    { titulo: "Engenharia de Software na UnB", texto: "Estudo na Universidade de Brasília e gosto de resolver problemas." },
    { titulo: "Três jeitos de praticar", texto: "Um aplicativo próprio, um site voluntário e colaboração em código aberto. Cada projeto me cobra algo diferente." },
  ],

  // Ex.: { periodo: "2025 a 2026", titulo: "Estágio em desenvolvimento", local: "Empresa" }
  trajetoria: [],

  contato: {
    email: "",     // ex.: "voce@exemplo.com"
    github: "https://github.com/Mateiki",
    linkedin: "",  // ex.: "https://www.linkedin.com/in/seu-usuario"
    curriculo: "", // ex.: "curriculo.pdf"
  },
};
