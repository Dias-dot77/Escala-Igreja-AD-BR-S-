const STORAGE_PESSOAS = "escala_igreja_pessoas_v1";
const STORAGE_ESCALAS = "escala_igreja_escalas_v1";
const STORAGE_MENSAGEM_EXPORT = "escala_igreja_mensagem_export_v1";
const STORAGE_SANTA_CEIA = "escala_igreja_santa_ceia_v1";
const MENSAGEM_EXPORT_PADRAO =
  "Por favor chegar 30 min antes do início do culto. Quem não estiver na escala e não poder comparecer por algum motivo.";

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const DIAS_SEMANA = [
  "Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira",
  "Quinta-feira", "Sexta-feira", "Sábado"
];

const elMes = document.getElementById("mes");
const elData = document.getElementById("data");
const elDiaSemana = document.getElementById("diaSemana");
const elFormPessoa = document.getElementById("formPessoa");
const elNomePessoa = document.getElementById("nomePessoa");
const elListaPessoas = document.getElementById("listaPessoas");
const elCargoAbrir = document.getElementById("cargoAbrir");
const elCargoFechar = document.getElementById("cargoFechar");
const elCargoLateral = document.getElementById("cargoLateral");
const elCargoFrente = document.getElementById("cargoFrente");
const elBtnRodizio = document.getElementById("btnRodizio");
const elBtnSalvarEscala = document.getElementById("btnSalvarEscala");
const elHistorico = document.getElementById("historicoEscalas");
const elMesExportar = document.getElementById("mesExportar");
const elBtnBaixarEscalaMes = document.getElementById("btnBaixarEscalaMes");
const elMensagemExportacao = document.getElementById("mensagemExportacao");

const elMesCeia = document.getElementById("mesCeia");
const elAnoCeia = document.getElementById("anoCeia");
const elDataCeia = document.getElementById("dataCeia");
const elCeiaAbrir = document.getElementById("ceiaAbrir");
const elCeiaFechar = document.getElementById("ceiaFechar");
const elCeiaLateral = document.getElementById("ceiaLateral");
const elCeiaFrente = document.getElementById("ceiaFrente");
const elCeiaServir1 = document.getElementById("ceiaServir1");
const elCeiaServir2 = document.getElementById("ceiaServir2");
const elCeiaServir3 = document.getElementById("ceiaServir3");
const elMensagemCeia = document.getElementById("mensagemCeia");
const elBtnSalvarCeia = document.getElementById("btnSalvarCeia");
const elBtnBaixarCeia = document.getElementById("btnBaixarCeia");

let pessoas = carregarJSON(STORAGE_PESSOAS, [
  "Marcos/Juceli",
  "Daurivan/Naty",
  "Alex/Fabiana",
  "Gledison/Joina"
]);

let escalas = carregarJSON(STORAGE_ESCALAS, []);
let santaCeias = carregarJSON(STORAGE_SANTA_CEIA, {});

function carregarJSON(chave, padrao) {
  try {
    const raw = localStorage.getItem(chave);
    return raw ? JSON.parse(raw) : padrao;
  } catch {
    return padrao;
  }
}

function salvarJSON(chave, valor) {
  localStorage.setItem(chave, JSON.stringify(valor));
}

function nomePrincipal(casalOuNome) {
  if (!casalOuNome) return "";
  return casalOuNome.split("/")[0].trim();
}

function formatarDataBR(iso) {
  if (!iso || !iso.includes("-")) return iso || "";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function atualizarDiaPelaData() {
  const val = elData.value;
  if (!val) {
    elDiaSemana.value = "";
    return;
  }
  const [ano, mesNum, dia] = val.split("-").map(Number);
  const dt = new Date(ano, mesNum - 1, dia);
  if (!Number.isNaN(dt.getTime())) {
    elDiaSemana.value = DIAS_SEMANA[dt.getDay()];
    elMes.value = MESES[dt.getMonth()];
    if (elMesExportar) {
      elMesExportar.value = MESES[dt.getMonth()];
    }
  }
}

function renderizarMesesExportacao() {
  if (!elMesExportar) return;
  const atual = elMesExportar.value || elMes.value || "Janeiro";
  elMesExportar.innerHTML = "";
  MESES.forEach((m) => {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    elMesExportar.appendChild(opt);
  });
  elMesExportar.value = MESES.includes(atual) ? atual : "Janeiro";
}

function renderizarPessoas() {
  elListaPessoas.innerHTML = "";
  pessoas.forEach((pessoa, idx) => {
    const li = document.createElement("li");
    li.className = "tag-pessoa";
    li.innerHTML = `<span>${escaparHTML(pessoa)}</span>`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.title = "Remover";
    btn.textContent = "×";
    btn.addEventListener("click", () => {
      pessoas.splice(idx, 1);
      salvarJSON(STORAGE_PESSOAS, pessoas);
      renderizarPessoas();
      renderizarSelectsCargos();
      renderizarSelectsCeia();
    });
    li.appendChild(btn);
    elListaPessoas.appendChild(li);
  });
}

const OPCOES_LATERAL = ["Rayuri", "André", "Samuel", "Daurivan", "Luiz"];

function renderizarSelectsCargos(valores = {}) {
  const selects = [elCargoAbrir, elCargoFechar, elCargoLateral, elCargoFrente];
  selects.forEach((sel, i) => {
    const anterior = [valores.abrir, valores.fechar, valores.lateral, valores.frente][i] ?? sel.value;
    sel.innerHTML = '<option value="">-- Selecionar --</option>';
    const listaOpcoes = sel === elCargoLateral ? OPCOES_LATERAL : pessoas;
    listaOpcoes.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = sel === elCargoAbrir ? homemDoCasal(p) : p;
      opt.textContent = sel === elCargoAbrir ? homemDoCasal(p) : p;
      if (sel === elCargoAbrir) {
        opt.dataset.casal = p;
      }
      sel.appendChild(opt);
    });
    if (anterior) {
      if (![...sel.options].some((o) => o.value === anterior) && sel === elCargoFechar) {
        const optExtra = document.createElement("option");
        optExtra.value = anterior;
        optExtra.textContent = anterior;
        sel.appendChild(optExtra);
      }
      if ([...sel.options].some((o) => o.value === anterior)) {
        sel.value = anterior;
      }
    }
  });
  if (elCargoAbrir.value) {
    const optAbrir = elCargoAbrir.selectedOptions[0];
    const casalAbrir = (optAbrir && optAbrir.dataset.casal) || elCargoAbrir.value;
    garantirOpcaoFechar(homemDoCasal(casalAbrir));
    elCargoFrente.value = casalAbrir;
  }
}

function homemDoCasal(casalOuNome) {
  if (!casalOuNome) return "";
  const partes = casalOuNome.split("/").map((p) => p.trim()).filter(Boolean);
  return partes[0] || "";
}

function garantirOpcaoFechar(nomeHomem) {
  if (!nomeHomem) return;
  const existenteExato = [...elCargoFechar.options].find(
    (o) => o.value.toLowerCase() === nomeHomem.toLowerCase()
  );
  if (existenteExato) {
    elCargoFechar.value = existenteExato.value;
    return;
  }
  const opt = document.createElement("option");
  opt.value = nomeHomem;
  opt.textContent = nomeHomem;
  elCargoFechar.appendChild(opt);
  elCargoFechar.value = nomeHomem;
}

function aplicarEspelhamentoAbrir() {
  const optAbrir = elCargoAbrir.selectedOptions[0];
  const homem = elCargoAbrir.value;
  if (!homem) {
    elCargoFechar.value = "";
    elCargoFrente.value = "";
    return;
  }
  const casalAbrir = (optAbrir && optAbrir.dataset.casal) || homem;
  garantirOpcaoFechar(homem);
  elCargoFrente.value = casalAbrir;
}

function rodizioAutomatico() {
  if (pessoas.length === 0) {
    alert("Adicione pelo menos um casal ou pessoa na equipe.");
    return;
  }
  const offset = escalas.length % pessoas.length;
  const casalAbrir = pessoas[offset % pessoas.length];
  const abrir = homemDoCasal(casalAbrir);
  const fechar = abrir;
  const lateral = elCargoLateral.value || "";
  const frente = casalAbrir;
  renderizarSelectsCargos({ abrir, fechar, lateral, frente });
  garantirOpcaoFechar(fechar);
}

function salvarEscala() {
  const dataISO = elData.value;
  const mes = elMes.value;
  const diaSemana = elDiaSemana.value || "A definir";
  const optAbrir = elCargoAbrir.selectedOptions[0];
  const abrir = elCargoAbrir.value;
  const casalAbrir = (optAbrir && optAbrir.dataset.casal) || abrir;
  const fechar = homemDoCasal(casalAbrir) || elCargoFechar.value;
  const lateral = elCargoLateral.value;
  const frente = elCargoFrente.value || casalAbrir;

  if (!dataISO) {
    alert("Selecione a data do culto ou reunião.");
    return;
  }
  if (!abrir) {
    alert("Selecione quem vai abrir a igreja.");
    return;
  }

  const novaEscala = {
    id: Date.now(),
    data: dataISO,
    dataFormatada: formatarDataBR(dataISO),
    mes,
    diaSemana,
    abrir,
    fechar,
    lateral: lateral || "-",
    frente: frente || "-"
  };

  escalas.unshift(novaEscala);
  escalas.sort((a, b) => (b.data || "").localeCompare(a.data || ""));
  salvarJSON(STORAGE_ESCALAS, escalas);
  if (elMesExportar) elMesExportar.value = mes;
  renderizarHistorico();
  atualizarEstadoBotaoExportacao();
}

function escaparHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderizarHistorico() {
  elHistorico.innerHTML = "";
  if (escalas.length === 0) {
    elHistorico.innerHTML = '<div class="item-escala">Nenhuma escala salva ainda.</div>';
    return;
  }

  escalas.forEach((item) => {
    const div = document.createElement("div");
    div.className = "item-escala";

    const topo = document.createElement("div");
    topo.className = "topo-item";
    const sufixoCeia = item.tipo === "Santa Ceia" ? " • Santa Ceia (3º Domingo)" : "";
    topo.innerHTML = `<span>${escaparHTML(item.dataFormatada || formatarDataBR(item.data))} • ${escaparHTML(item.diaSemana || "")}${sufixoCeia} (${escaparHTML(item.mes || "")})</span>`;

    const acoesItem = document.createElement("div");
    acoesItem.className = "acoes-item";

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn-editar-item";
    btnEditar.textContent = "Editar";

    const btnExcluir = document.createElement("button");
    btnExcluir.type = "button";
    btnExcluir.textContent = "Excluir";
    btnExcluir.addEventListener("click", () => {
      escalas = escalas.filter((e) => e.id !== item.id);
      salvarJSON(STORAGE_ESCALAS, escalas);
      renderizarHistorico();
      atualizarEstadoBotaoExportacao();
    });

    acoesItem.appendChild(btnEditar);
    acoesItem.appendChild(btnExcluir);
    topo.appendChild(acoesItem);
    div.appendChild(topo);

    const linhas = [
      ["Abrir", item.abrir],
      ["Fechar", item.fechar],
      ["Lateral", item.lateral],
      ["Frente", item.frente]
    ];
    if (item.tipo === "Santa Ceia") {
      linhas.push(["Servir a Ceia (1)", item.servir1]);
      linhas.push(["Servir a Ceia (2)", item.servir2]);
      linhas.push(["Servir a Ceia (3)", item.servir3]);
      if (item.mensagem) {
        linhas.push(["Mensagem", item.mensagem]);
      }
    }

    const conteudoLinhas = document.createElement("div");
    linhas.forEach(([rotulo, valor]) => {
      const linha = document.createElement("div");
      linha.innerHTML = `<strong>${rotulo}:</strong> ${escaparHTML(valor || "-")}`;
      conteudoLinhas.appendChild(linha);
    });
    div.appendChild(conteudoLinhas);

    btnEditar.addEventListener("click", () => {
      if (div.querySelector(".form-edicao-escala")) return;
      conteudoLinhas.style.display = "none";
      btnEditar.disabled = true;

      const formEdicao = document.createElement("div");
      formEdicao.className = "form-edicao-escala";

      const gridEdicao = document.createElement("div");
      gridEdicao.className = "grid-edicao-escala";

      const criarCampoData = (labelTexto, valorInicial) => {
        const wrap = document.createElement("div");
        wrap.className = "campo";
        const lbl = document.createElement("label");
        lbl.textContent = labelTexto;
        const inp = document.createElement("input");
        inp.type = "date";
        inp.value = valorInicial || "";
        wrap.appendChild(lbl);
        wrap.appendChild(inp);
        return { wrap, inp };
      };

      const criarSelectEdicao = (labelTexto, opcoes, valorInicial) => {
        const wrap = document.createElement("div");
        wrap.className = "campo";
        const lbl = document.createElement("label");
        lbl.textContent = labelTexto;
        const sel = document.createElement("select");
        const optVazio = document.createElement("option");
        optVazio.value = "";
        optVazio.textContent = "-- Selecionar --";
        sel.appendChild(optVazio);

        opcoes.forEach((op) => {
          const opt = document.createElement("option");
          if (typeof op === "string") {
            opt.value = op;
            opt.textContent = op;
          } else {
            opt.value = op.value;
            opt.textContent = op.label;
            if (op.casal) opt.dataset.casal = op.casal;
          }
          sel.appendChild(opt);
        });

        const inicial = valorInicial && valorInicial !== "-" ? valorInicial : "";
        if (inicial && ![...sel.options].some((o) => o.value === inicial)) {
          const optExtra = document.createElement("option");
          optExtra.value = inicial;
          optExtra.textContent = inicial;
          sel.appendChild(optExtra);
        }
        sel.value = inicial;

        wrap.appendChild(lbl);
        wrap.appendChild(sel);
        return { wrap, inp: sel };
      };

      const opcoesHomens = pessoas.map((p) => ({
        value: homemDoCasal(p),
        label: homemDoCasal(p),
        casal: p
      }));
      const nomesIndividuaisEdicao = listarNomesSeparados(pessoas);

      const cData = criarCampoData("Data", item.data || "");
      const cAbrir = criarSelectEdicao(
        "Abrir",
        item.tipo === "Santa Ceia" ? opcoesHomens : pessoas,
        item.abrir || ""
      );
      const cFechar = criarSelectEdicao(
        "Fechar",
        item.tipo === "Santa Ceia" ? opcoesHomens : pessoas,
        item.fechar || ""
      );
      const cLateral = criarSelectEdicao("Lateral", OPCOES_LATERAL, item.lateral || "");
      const cFrente = criarSelectEdicao("Frente", pessoas, item.frente || "");

      cAbrir.inp.addEventListener("change", () => {
        const optAbrir = cAbrir.inp.selectedOptions[0];
        const homem = cAbrir.inp.value;
        if (!homem) return;
        const casalAbrir = (optAbrir && optAbrir.dataset.casal) || homem;
        const homemFechar = homemDoCasal(casalAbrir) || homem;
        if (![...cFechar.inp.options].some((o) => o.value === homemFechar)) {
          const optEx = document.createElement("option");
          optEx.value = homemFechar;
          optEx.textContent = homemFechar;
          cFechar.inp.appendChild(optEx);
        }
        cFechar.inp.value = homemFechar;
        if ([...cFrente.inp.options].some((o) => o.value === casalAbrir)) {
          cFrente.inp.value = casalAbrir;
        }
      });

      gridEdicao.appendChild(cData.wrap);
      gridEdicao.appendChild(cAbrir.wrap);
      gridEdicao.appendChild(cFechar.wrap);
      gridEdicao.appendChild(cLateral.wrap);
      gridEdicao.appendChild(cFrente.wrap);

      let cServir1, cServir2, cServir3, cMensagem;
      if (item.tipo === "Santa Ceia") {
        cServir1 = criarSelectEdicao("Servir a Ceia (1)", nomesIndividuaisEdicao, item.servir1 || "");
        cServir2 = criarSelectEdicao("Servir a Ceia (2)", nomesIndividuaisEdicao, item.servir2 || "");
        cServir3 = criarSelectEdicao("Servir a Ceia (3)", nomesIndividuaisEdicao, item.servir3 || "");
        gridEdicao.appendChild(cServir1.wrap);
        gridEdicao.appendChild(cServir2.wrap);
        gridEdicao.appendChild(cServir3.wrap);
      }

      formEdicao.appendChild(gridEdicao);

      if (item.tipo === "Santa Ceia") {
        const wrapMsg = document.createElement("div");
        wrapMsg.className = "campo";
        const lblMsg = document.createElement("label");
        lblMsg.textContent = "Mensagem da Santa Ceia";
        cMensagem = document.createElement("textarea");
        cMensagem.rows = 2;
        cMensagem.value = item.mensagem || "";
        wrapMsg.appendChild(lblMsg);
        wrapMsg.appendChild(cMensagem);
        formEdicao.appendChild(wrapMsg);
      }

      const acoesEdicao = document.createElement("div");
      acoesEdicao.className = "acoes-edicao-escala";

      const btnSalvarEd = document.createElement("button");
      btnSalvarEd.type = "button";
      btnSalvarEd.className = "btn-salvar-edicao";
      btnSalvarEd.textContent = "Salvar edição";

      const btnCancelarEd = document.createElement("button");
      btnCancelarEd.type = "button";
      btnCancelarEd.className = "btn-cancelar-edicao";
      btnCancelarEd.textContent = "Cancelar";

      btnCancelarEd.addEventListener("click", () => {
        formEdicao.remove();
        conteudoLinhas.style.display = "";
        btnEditar.disabled = false;
      });

      btnSalvarEd.addEventListener("click", () => {
        const novaData = cData.inp.value.trim() || item.data;
        const atualizado = {
          ...item,
          data: novaData,
          dataFormatada: novaData && novaData.includes("-") ? formatarDataBR(novaData) : item.dataFormatada,
          abrir: cAbrir.inp.value.trim() || "-",
          fechar: cFechar.inp.value.trim() || "-",
          lateral: cLateral.inp.value.trim() || "-",
          frente: cFrente.inp.value.trim() || "-"
        };

        if (novaData && novaData.includes("-")) {
          const [anoN, mesN, diaN] = novaData.split("-").map(Number);
          const dtN = new Date(anoN, mesN - 1, diaN);
          if (!Number.isNaN(dtN.getTime())) {
            atualizado.mes = MESES[dtN.getMonth()];
            atualizado.diaSemana = item.tipo === "Santa Ceia" ? "Domingo" : DIAS_SEMANA[dtN.getDay()];
          }
        }

        if (item.tipo === "Santa Ceia") {
          atualizado.servir1 = cServir1.inp.value.trim() || "-";
          atualizado.servir2 = cServir2.inp.value.trim() || "-";
          atualizado.servir3 = cServir3.inp.value.trim() || "-";
          atualizado.mensagem = cMensagem ? cMensagem.value.trim() : "";

          const chaveCeia = String(item.id).replace(/^ceia-/, "");
          if (santaCeias[chaveCeia]) {
            santaCeias[chaveCeia] = {
              ...santaCeias[chaveCeia],
              data: atualizado.dataFormatada,
              abrir: atualizado.abrir === "-" ? "" : atualizado.abrir,
              fechar: atualizado.fechar === "-" ? "" : atualizado.fechar,
              lateral: atualizado.lateral === "-" ? "" : atualizado.lateral,
              frente: atualizado.frente === "-" ? "" : atualizado.frente,
              servir1: atualizado.servir1 === "-" ? "" : atualizado.servir1,
              servir2: atualizado.servir2 === "-" ? "" : atualizado.servir2,
              servir3: atualizado.servir3 === "-" ? "" : atualizado.servir3,
              mensagem: atualizado.mensagem
            };
            salvarJSON(STORAGE_SANTA_CEIA, santaCeias);
          }
        }

        escalas = escalas.map((e) => (e.id === item.id ? atualizado : e));
        escalas.sort((a, b) => (b.data || "").localeCompare(a.data || ""));
        salvarJSON(STORAGE_ESCALAS, escalas);
        renderizarHistorico();
        atualizarEstadoBotaoExportacao();
      });

      acoesEdicao.appendChild(btnCancelarEd);
      acoesEdicao.appendChild(btnSalvarEd);
      formEdicao.appendChild(acoesEdicao);
      div.appendChild(formEdicao);
    });

    elHistorico.appendChild(div);
  });
}

async function carregarLogoCanvas(caminhos) {
  const isFileProtocol = window.location.protocol === "file:";
  for (const src of caminhos) {
    const img = await new Promise((resolve) => {
      const el = new Image();
      if (!isFileProtocol) {
        el.crossOrigin = "anonymous";
      }
      el.onload = () => resolve(el);
      el.onerror = () => resolve(null);
      el.src = encodeURI(src);
    });
    if (img) return img;
  }
  return null;
}

function desenharMarcaDaguaCanvas(ctx, img, largura, altura) {
  if (!img) return;
  ctx.save();
  ctx.globalAlpha = 0.34;
  const maxDim = Math.min(largura * 0.65, altura * 0.45);
  const ratio = img.width / img.height || 1;
  const w = ratio >= 1 ? maxDim : maxDim * ratio;
  const h = ratio >= 1 ? maxDim / ratio : maxDim;
  ctx.drawImage(img, (largura - w) / 2, (altura - h) / 2, w, h);
  ctx.restore();
}

function desenharLogoCabecalho(ctx, img, largura) {
  if (!img) return;
  ctx.save();
  const maxH = 110;
  const ratio = img.width / img.height || 1;
  const h = maxH;
  const w = h * ratio;
  const x = (largura - w) / 2;
  const y = 38;

  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.beginPath();
  ctx.roundRect(x - 18, y - 10, w + 36, h + 20, 18);
  ctx.fill();

  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}

function quebrarLinhasCanvas(ctx, texto, larguraMax) {
  const palavras = texto.split(/\s+/).filter(Boolean);
  const linhas = [];
  let atual = "";
  palavras.forEach((palavra) => {
    const teste = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(teste).width <= larguraMax) {
      atual = teste;
    } else {
      if (atual) linhas.push(atual);
      atual = palavra;
    }
  });
  if (atual) linhas.push(atual);
  return linhas;
}

async function baixarFotoEscalaMensal() {
  const mesSelecionado = (elMesExportar && elMesExportar.value) || elMes.value || "Janeiro";
  const escalasDoMes = escalas
    .filter((item) => item.mes === mesSelecionado)
    .sort((a, b) => (a.data || "").localeCompare(b.data || ""));

  if (escalasDoMes.length === 0) {
    alert(`Não há escalas salvas para ${mesSelecionado}.`);
    return;
  }

  const largura = 1080;
  const alturaCard = 204;
  const gap = 26;
  const topoOffset = 330;
  const mensagemTexto = (elMensagemExportacao ? elMensagemExportacao.value : MENSAGEM_EXPORT_PADRAO).trim();

  // Medição prévia da altura de cada card (Santa Ceia tem Servir 1/2 e mensagem própria)
  const tempCanvas = document.createElement("canvas");
  const tempCtx = tempCanvas.getContext("2d");
  tempCtx.font = "500 26px Inter, system-ui, sans-serif";
  const alturasCards = escalasDoMes.map((item) => {
    if (item.tipo !== "Santa Ceia") return alturaCard;
    let h = 342; // espaço extra para Servir a Ceia (1), (2) e (3) em duas linhas
    const msgCeia = (item.mensagem || "").trim();
    if (msgCeia) {
      const linhasCeia = quebrarLinhasCanvas(tempCtx, msgCeia, largura - 210);
      h += 28 + linhasCeia.length * 36;
    }
    return h;
  });

  let rodapeAltura = 114;
  if (mensagemTexto) {
    tempCtx.font = "600 28px Inter, system-ui, sans-serif";
    const linhasRodape = quebrarLinhasCanvas(tempCtx, mensagemTexto, largura - 196);
    const caixaRodapeH = Math.max(108, linhasRodape.length * 38 + 44);
    rodapeAltura = caixaRodapeH + 132;
  }

  const totalAlturaCards = alturasCards.reduce((acc, h) => acc + h + gap, 0);
  const altura = Math.max(1280, topoOffset + totalAlturaCards + rodapeAltura);

  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#f6f4ef";
  ctx.fillRect(0, 0, largura, altura);

  const logo = await carregarLogoCanvas([
    "logo-ad-bras.png",
    "Logo elegante A D com Brás_2.png",
    "Logo elegante A D com Brás.png"
  ]);

  desenharMarcaDaguaCanvas(ctx, logo, largura, altura);

  ctx.fillStyle = "#1f3a3d";
  ctx.fillRect(0, 0, largura, 18);
  ctx.fillStyle = "#9a6b2f";
  ctx.fillRect(0, 18, largura, 5);

  desenharLogoCabecalho(ctx, logo, largura);

  ctx.textAlign = "center";
  ctx.fillStyle = "#9a6b2f";
  ctx.font = "600 24px Inter, system-ui, sans-serif";
  ctx.fillText("ORGANIZAÇÃO LITÚRGICA • AD TAUBATÉ - SP (BRÁS)", largura / 2, 200);

  ctx.fillStyle = "#1f3a3d";
  ctx.font = "600 60px Fraunces, Georgia, serif";
  ctx.fillText(`Escala Mensal — ${mesSelecionado}`, largura / 2, 262);

  ctx.strokeStyle = "rgba(154, 107, 47, 0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 274);
  ctx.lineTo(largura - 76, 274);
  ctx.stroke();

  let y = topoOffset;
  escalasDoMes.forEach((item, idx) => {
    const hCard = alturasCards[idx] || alturaCard;
    const isCeia = item.tipo === "Santa Ceia";
    const sufixoCeia = isCeia ? " • Santa Ceia 🍇🍞 (1º Coríntios 11:23-26)" : "";

    ctx.fillStyle = "rgba(252, 251, 248, 0.28)";
    ctx.strokeStyle = isCeia ? "rgba(154, 107, 47, 0.72)" : "rgba(207, 200, 186, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(72, y, largura - 144, hCard, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1f3a3d";
    ctx.fillRect(72, y, 10, hCard);

    ctx.textAlign = "left";
    ctx.fillStyle = "#1f3a3d";
    const tituloCard = `${item.dataFormatada || formatarDataBR(item.data)} • ${item.diaSemana || ""}${sufixoCeia}`;
    const maxTituloW = largura - 106 - 92;
    let tituloFontSize = 34;
    ctx.font = `600 ${tituloFontSize}px Inter, system-ui, sans-serif`;
    while (tituloFontSize > 22 && ctx.measureText(tituloCard).width > maxTituloW) {
      tituloFontSize -= 1;
      ctx.font = `600 ${tituloFontSize}px Inter, system-ui, sans-serif`;
    }
    ctx.fillText(tituloCard, 106, y + 52);

    ctx.fillStyle = "#2b3332";
    ctx.font = "500 30px Inter, system-ui, sans-serif";
    ctx.fillText(`Abrir: ${item.abrir || "-"}   |   Fechar: ${item.fechar || "-"}`, 106, y + 110);
    ctx.fillText(`Lateral: ${item.lateral || "-"}   |   Frente: ${item.frente || "-"}`, 106, y + 162);

    if (isCeia) {
      ctx.fillText(
        `Servir a Ceia (1): ${item.servir1 || "-"}   |   Servir a Ceia (2): ${item.servir2 || "-"}`,
        106,
        y + 214
      );
      ctx.fillText(
        `Servir a Ceia (3): ${item.servir3 || "-"}`,
        106,
        y + 266
      );
      const msgCeia = (item.mensagem || "").trim();
      if (msgCeia) {
        ctx.font = "500 26px Inter, system-ui, sans-serif";
        ctx.fillStyle = "#2b3332";
        const linhasCeia = quebrarLinhasCanvas(ctx, msgCeia, largura - 210);
        let msgY = y + 318;
        linhasCeia.forEach((linha) => {
          ctx.fillText(linha, 106, msgY);
          msgY += 36;
        });
      }
    }

    y += hCard + gap;
  });

  if (mensagemTexto) {
    ctx.save();
    ctx.font = "600 28px Inter, system-ui, sans-serif";
    const linhasMsg = quebrarLinhasCanvas(ctx, mensagemTexto, largura - 196);
    const linhaH = 38;
    const caixaH = Math.max(108, linhasMsg.length * linhaH + 44);
    const caixaY = altura - 86 - caixaH;

    ctx.fillStyle = "rgba(246, 244, 239, 0.9)";
    ctx.strokeStyle = "rgba(154, 107, 47, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(72, caixaY, largura - 144, caixaH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#1f3a3d";
    ctx.textBaseline = "middle";
    let textY = caixaY + caixaH / 2 - ((linhasMsg.length - 1) * linhaH) / 2;
    linhasMsg.forEach((linha) => {
      ctx.fillText(linha, largura / 2, textY);
      textY += linhaH;
    });
    ctx.restore();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#5f6967";
  ctx.font = "500 25px Inter, system-ui, sans-serif";
  ctx.fillText(`Total de cultos/reuniões: ${escalasDoMes.length} • Escala da Igreja`, largura / 2, altura - 42);

  try {
    const link = document.createElement("a");
    link.download = `escala-${mesSelecionado.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } catch {
    alert("Não foi possível exportar a imagem diretamente por restrição do navegador. Abra o projeto via Live Server (http://localhost) para baixar o PNG.");
  }
}

/* ====== SANTA CEIA (3º DOMINGO DO MÊS) ====== */
function calcularTerceiroDomingo(ano, mesIndex) {
  const primeiroDia = new Date(ano, mesIndex, 1);
  const diaSemana = primeiroDia.getDay();
  const primeiroDomingo = diaSemana === 0 ? 1 : 1 + (7 - diaSemana);
  const terceiroDomingo = primeiroDomingo + 14;
  const dd = String(terceiroDomingo).padStart(2, "0");
  const mm = String(mesIndex + 1).padStart(2, "0");
  return `${dd}/${mm}/${ano}`;
}

function chaveCeiaAtual() {
  const ano = elAnoCeia ? Number(elAnoCeia.value) || new Date().getFullYear() : new Date().getFullYear();
  const mes = elMesCeia ? elMesCeia.value : MESES[new Date().getMonth()];
  return `${ano}-${mes}`;
}

function renderizarMesesCeia() {
  if (!elMesCeia) return;
  const atual = elMesCeia.value || MESES[new Date().getMonth()];
  elMesCeia.innerHTML = "";
  MESES.forEach((m) => {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    elMesCeia.appendChild(opt);
  });
  elMesCeia.value = MESES.includes(atual) ? atual : MESES[0];
  if (elAnoCeia && !elAnoCeia.value) {
    elAnoCeia.value = new Date().getFullYear();
  }
}

function listarNomesSeparados(lista) {
  const unicos = [];
  const adicionarNome = (nome) => {
    const limpo = String(nome || "").trim();
    if (!limpo) return;
    if (!unicos.some((u) => u.toLowerCase() === limpo.toLowerCase())) {
      unicos.push(limpo);
    }
  };
  lista.forEach((item) => {
    String(item)
      .split("/")
      .map((p) => p.trim())
      .filter(Boolean)
      .forEach(adicionarNome);
  });
  adicionarNome("Tiago");
  adicionarNome("Margarete");
  return unicos;
}

function garantirOpcaoCeiaFechar(nomeHomem) {
  if (!elCeiaFechar || !nomeHomem) return;
  const existente = [...elCeiaFechar.options].find(
    (o) => o.value.toLowerCase() === nomeHomem.toLowerCase()
  );
  if (existente) {
    elCeiaFechar.value = existente.value;
    return;
  }
  const opt = document.createElement("option");
  opt.value = nomeHomem;
  opt.textContent = nomeHomem;
  elCeiaFechar.appendChild(opt);
  elCeiaFechar.value = nomeHomem;
}

function aplicarEspelhamentoCeiaAbrir() {
  if (!elCeiaAbrir || !elCeiaFechar || !elCeiaFrente) return;
  const optAbrir = elCeiaAbrir.selectedOptions[0];
  const homem = elCeiaAbrir.value;
  if (!homem) {
    elCeiaFechar.value = "";
    elCeiaFrente.value = "";
    return;
  }
  const casalAbrir = (optAbrir && optAbrir.dataset.casal) || homem;
  garantirOpcaoCeiaFechar(homem);
  elCeiaFrente.value = casalAbrir;
}

function renderizarSelectsCeia() {
  const selects = [elCeiaAbrir, elCeiaFechar, elCeiaLateral, elCeiaFrente, elCeiaServir1, elCeiaServir2, elCeiaServir3];
  const nomesSeparados = listarNomesSeparados(pessoas);
  selects.forEach((sel) => {
    if (!sel) return;
    const anterior = sel.value;
    sel.innerHTML = '<option value="">-- Selecionar --</option>';
    if (sel === elCeiaLateral) {
      OPCOES_LATERAL.forEach((p) => {
        const opt = document.createElement("option");
        opt.value = p;
        opt.textContent = p;
        sel.appendChild(opt);
      });
    } else if (sel === elCeiaServir1 || sel === elCeiaServir2 || sel === elCeiaServir3) {
      nomesSeparados.forEach((nome) => {
        const opt = document.createElement("option");
        opt.value = nome;
        opt.textContent = nome;
        sel.appendChild(opt);
      });
    } else {
      pessoas.forEach((p) => {
        const opt = document.createElement("option");
        opt.value = sel === elCeiaAbrir ? homemDoCasal(p) : p;
        opt.textContent = sel === elCeiaAbrir ? homemDoCasal(p) : p;
        if (sel === elCeiaAbrir) {
          opt.dataset.casal = p;
        }
        sel.appendChild(opt);
      });
    }
    if (anterior) {
      if (![...sel.options].some((o) => o.value === anterior) && sel === elCeiaFechar) {
        const optExtra = document.createElement("option");
        optExtra.value = anterior;
        optExtra.textContent = anterior;
        sel.appendChild(optExtra);
      }
      if ([...sel.options].some((o) => o.value === anterior)) {
        sel.value = anterior;
      }
    }
  });
}

function carregarSantaCeiaDoMes() {
  if (!elMesCeia || !elAnoCeia || !elDataCeia) return;
  const mesNome = elMesCeia.value || MESES[new Date().getMonth()];
  const mesIndex = Math.max(0, MESES.indexOf(mesNome));
  const ano = Number(elAnoCeia.value) || new Date().getFullYear();
  elDataCeia.value = calcularTerceiroDomingo(ano, mesIndex);

  const registro = santaCeias[chaveCeiaAtual()] || {};
  renderizarSelectsCeia();
  if (elCeiaAbrir) elCeiaAbrir.value = registro.abrir || "";
  if (elCeiaFechar) {
    if (registro.fechar) garantirOpcaoCeiaFechar(registro.fechar);
    else elCeiaFechar.value = "";
  }
  if (elCeiaLateral) elCeiaLateral.value = registro.lateral || "";
  if (elCeiaFrente) elCeiaFrente.value = registro.frente || "";
  if (elCeiaAbrir && elCeiaAbrir.value) {
    aplicarEspelhamentoCeiaAbrir();
  }
  if (elCeiaServir1) elCeiaServir1.value = registro.servir1 || "";
  if (elCeiaServir2) elCeiaServir2.value = registro.servir2 || "";
  if (elCeiaServir3) elCeiaServir3.value = registro.servir3 || "";
  if (elMensagemCeia) elMensagemCeia.value = registro.mensagem || "";
}

function salvarSantaCeia() {
  const chave = chaveCeiaAtual();
  const dataBR = elDataCeia ? elDataCeia.value : "";
  const mes = elMesCeia ? elMesCeia.value : "";
  const ano = elAnoCeia ? elAnoCeia.value : "";
  const optCeiaAbrir = elCeiaAbrir && elCeiaAbrir.selectedOptions[0];
  const abrir = elCeiaAbrir ? elCeiaAbrir.value : "";
  const casalCeiaAbrir = (optCeiaAbrir && optCeiaAbrir.dataset.casal) || abrir;
  const fechar = homemDoCasal(casalCeiaAbrir) || (elCeiaFechar ? elCeiaFechar.value : "");
  const lateral = elCeiaLateral ? elCeiaLateral.value : "";
  const frente = (elCeiaFrente ? elCeiaFrente.value : "") || casalCeiaAbrir;
  const servir1 = elCeiaServir1 ? elCeiaServir1.value : "";
  const servir2 = elCeiaServir2 ? elCeiaServir2.value : "";
  const servir3 = elCeiaServir3 ? elCeiaServir3.value : "";
  const mensagem = elMensagemCeia ? elMensagemCeia.value.trim() : "";

  santaCeias[chave] = {
    data: dataBR,
    mes,
    ano,
    abrir,
    fechar,
    lateral,
    frente,
    servir1,
    servir2,
    servir3,
    mensagem
  };
  salvarJSON(STORAGE_SANTA_CEIA, santaCeias);

  // Converte dd/mm/aaaa para yyyy-mm-dd para ordenar corretamente nas Escalas Salvas
  let dataISO = dataBR;
  if (dataBR && dataBR.includes("/")) {
    const [d, m, a] = dataBR.split("/");
    dataISO = `${a}-${m}-${d}`;
  }

  const registroEscala = {
    id: `ceia-${chave}`,
    tipo: "Santa Ceia",
    data: dataISO,
    dataFormatada: dataBR,
    mes,
    diaSemana: "Domingo",
    abrir: abrir || "-",
    fechar: fechar || "-",
    lateral: lateral || "-",
    frente: frente || "-",
    servir1: servir1 || "-",
    servir2: servir2 || "-",
    servir3: servir3 || "-",
    mensagem: mensagem || ""
  };

  const idxExistente = escalas.findIndex((e) => e.id === registroEscala.id);
  if (idxExistente >= 0) {
    escalas[idxExistente] = registroEscala;
  } else {
    escalas.unshift(registroEscala);
  }
  escalas.sort((a, b) => (b.data || "").localeCompare(a.data || ""));
  salvarJSON(STORAGE_ESCALAS, escalas);
  if (elMesExportar) elMesExportar.value = mes;
  renderizarHistorico();
  atualizarEstadoBotaoExportacao();

  alert(`Escala da Santa Ceia (${santaCeias[chave].data}) salva e adicionada às Escalas Salvas!`);
}

async function baixarImagemSantaCeia() {
  const mesNome = (elMesCeia && elMesCeia.value) || MESES[new Date().getMonth()];
  const ano = (elAnoCeia && elAnoCeia.value) || new Date().getFullYear();
  const dataCeia = (elDataCeia && elDataCeia.value) || calcularTerceiroDomingo(Number(ano), Math.max(0, MESES.indexOf(mesNome)));
  const abrir = (elCeiaAbrir && elCeiaAbrir.value) || "-";
  const fechar = (elCeiaFechar && elCeiaFechar.value) || "-";
  const lateral = (elCeiaLateral && elCeiaLateral.value) || "-";
  const frente = (elCeiaFrente && elCeiaFrente.value) || "-";
  const servir1 = (elCeiaServir1 && elCeiaServir1.value) || "-";
  const servir2 = (elCeiaServir2 && elCeiaServir2.value) || "-";
  const servir3 = (elCeiaServir3 && elCeiaServir3.value) || "-";
  const mensagemTexto = (elMensagemCeia ? elMensagemCeia.value : "").trim();

  const largura = 1080;
  const altura = 1080;

  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#f6f4ef";
  ctx.fillRect(0, 0, largura, altura);

  const logo = await carregarLogoCanvas([
    "logo-ad-bras.png",
    "Logo elegante A D com Brás_2.png",
    "Logo elegante A D com Brás.png"
  ]);

  desenharMarcaDaguaCanvas(ctx, logo, largura, altura);

  ctx.fillStyle = "#1f3a3d";
  ctx.fillRect(0, 0, largura, 18);
  ctx.fillStyle = "#9a6b2f";
  ctx.fillRect(0, 18, largura, 5);

  desenharLogoCabecalho(ctx, logo, largura);

  ctx.textAlign = "center";
  ctx.fillStyle = "#9a6b2f";
  ctx.font = "600 20px Inter, system-ui, sans-serif";
  ctx.fillText("ORGANIZAÇÃO LITÚRGICA • AD TAUBATÉ - SP (BRÁS)", largura / 2, 198);

  ctx.fillStyle = "#1f3a3d";
  ctx.font = "600 48px Fraunces, Georgia, serif";
  ctx.fillText(`Santa Ceia — ${mesNome}`, largura / 2, 252);

  ctx.fillStyle = "#9a6b2f";
  ctx.font = "600 26px Inter, system-ui, sans-serif";
  ctx.fillText(`${dataCeia} • 3º Domingo`, largura / 2, 298);

  ctx.strokeStyle = "rgba(154, 107, 47, 0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 326);
  ctx.lineTo(largura - 76, 326);
  ctx.stroke();

  const cardY = 350;
  const cardH = 406;
  ctx.fillStyle = "rgba(252, 251, 248, 0.35)";
  ctx.strokeStyle = "rgba(207, 200, 186, 0.78)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(72, cardY, largura - 144, cardH, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#1f3a3d";
  ctx.fillRect(72, cardY, 12, cardH);

  ctx.textAlign = "left";
  ctx.fillStyle = "#2b3332";
  ctx.font = "600 28px Inter, system-ui, sans-serif";
  ctx.fillText(`Abrir a igreja:    ${abrir}`, 114, cardY + 58);
  ctx.fillText(`Fechar a igreja:   ${fechar}`, 114, cardY + 112);
  ctx.fillText(`Lateral:           ${lateral}`, 114, cardY + 166);
  ctx.fillText(`Frente:            ${frente}`, 114, cardY + 220);
  ctx.fillText(`Servir a Ceia (1): ${servir1}`, 114, cardY + 274);
  ctx.fillText(`Servir a Ceia (2): ${servir2}`, 114, cardY + 328);
  ctx.fillText(`Servir a Ceia (3): ${servir3}`, 114, cardY + 382);

  if (mensagemTexto) {
    ctx.save();
    ctx.font = "600 22px Inter, system-ui, sans-serif";
    const linhasMsg = quebrarLinhasCanvas(ctx, mensagemTexto, largura - 196);
    const linhaH = 30;
    const caixaH = Math.max(90, linhasMsg.length * linhaH + 40);
    const caixaY = 720;

    ctx.fillStyle = "rgba(246, 244, 239, 0.9)";
    ctx.strokeStyle = "rgba(154, 107, 47, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(72, caixaY, largura - 144, caixaH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#1f3a3d";
    ctx.textBaseline = "middle";
    let textY = caixaY + caixaH / 2 - ((linhasMsg.length - 1) * linhaH) / 2;
    linhasMsg.forEach((linha) => {
      ctx.fillText(linha, largura / 2, textY);
      textY += linhaH;
    });
    ctx.restore();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#5f6967";
  ctx.font = "500 20px Inter, system-ui, sans-serif";
  ctx.fillText(`Santa Ceia • ${mesNome}/${ano} • Escala da Igreja`, largura / 2, altura - 42);

  try {
    const link = document.createElement("a");
    link.download = `santa-ceia-${mesNome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")}-${ano}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } catch {
    alert("Não foi possível exportar a imagem diretamente por restrição do navegador. Abra o projeto via Live Server (http://localhost) para baixar o PNG.");
  }
}

elFormPessoa.addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = elNomePessoa.value.trim();
  if (!nome) return;
  if (!pessoas.includes(nome)) {
    pessoas.push(nome);
    salvarJSON(STORAGE_PESSOAS, pessoas);
    renderizarPessoas();
    renderizarSelectsCargos();
    renderizarSelectsCeia();
  }
  elNomePessoa.value = "";
  elNomePessoa.focus();
});

elData.addEventListener("change", atualizarDiaPelaData);
elCargoAbrir.addEventListener("change", aplicarEspelhamentoAbrir);
elCargoFechar.addEventListener("change", () => {
  if (elCargoAbrir.value) {
    garantirOpcaoFechar(elCargoAbrir.value);
  }
});
elCargoFrente.addEventListener("change", () => {
  if (elCargoAbrir.value) {
    const optAbrir = elCargoAbrir.selectedOptions[0];
    const casalAbrir = (optAbrir && optAbrir.dataset.casal) || elCargoAbrir.value;
    elCargoFrente.value = casalAbrir;
  }
});
elBtnRodizio.addEventListener("click", rodizioAutomatico);
elBtnSalvarEscala.addEventListener("click", salvarEscala);
if (elBtnBaixarEscalaMes) {
  elBtnBaixarEscalaMes.addEventListener("click", baixarFotoEscalaMensal);
}
if (elMesCeia) {
  elMesCeia.addEventListener("change", carregarSantaCeiaDoMes);
}
if (elAnoCeia) {
  elAnoCeia.addEventListener("change", carregarSantaCeiaDoMes);
}
if (elCeiaAbrir) {
  elCeiaAbrir.addEventListener("change", aplicarEspelhamentoCeiaAbrir);
}
if (elCeiaFechar) {
  elCeiaFechar.addEventListener("change", () => {
    if (elCeiaAbrir && elCeiaAbrir.value) {
      garantirOpcaoCeiaFechar(elCeiaAbrir.value);
    }
  });
}
if (elCeiaFrente) {
  elCeiaFrente.addEventListener("change", () => {
    if (elCeiaAbrir && elCeiaAbrir.value) {
      const optAbrir = elCeiaAbrir.selectedOptions[0];
      const casalAbrir = (optAbrir && optAbrir.dataset.casal) || elCeiaAbrir.value;
      elCeiaFrente.value = casalAbrir;
    }
  });
}
if (elBtnSalvarCeia) {
  elBtnSalvarCeia.addEventListener("click", salvarSantaCeia);
}
if (elBtnBaixarCeia) {
  elBtnBaixarCeia.addEventListener("click", baixarImagemSantaCeia);
}

function atualizarEstadoBotaoExportacao() {
  if (!elBtnBaixarEscalaMes || !elMesExportar) return;
  const mesSel = elMesExportar.value || elMes.value || "Janeiro";
  const qtd = escalas.filter((item) => item.mes === mesSel).length;
  elBtnBaixarEscalaMes.textContent =
    qtd > 0 ? `Baixar Foto da Escala (${qtd})` : "Baixar Foto da Escala";
}

if (elMesExportar) {
  elMesExportar.addEventListener("change", atualizarEstadoBotaoExportacao);
}

if (elMensagemExportacao) {
  const msgSalva = localStorage.getItem(STORAGE_MENSAGEM_EXPORT);
  elMensagemExportacao.value = msgSalva !== null ? msgSalva : MENSAGEM_EXPORT_PADRAO;
  elMensagemExportacao.addEventListener("input", () => {
    localStorage.setItem(STORAGE_MENSAGEM_EXPORT, elMensagemExportacao.value);
  });
}

renderizarMesesExportacao();
renderizarPessoas();
renderizarSelectsCargos();
renderizarHistorico();
atualizarEstadoBotaoExportacao();
renderizarMesesCeia();
carregarSantaCeiaDoMes();
