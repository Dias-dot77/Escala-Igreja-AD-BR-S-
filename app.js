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
  const padX = 36;
  const tableW = largura - padX * 2;
  const colWidths = [228, 134, 134, 152, 184, 176]; // soma = 1008
  const colX = [];
  let accX = padX;
  for (const w of colWidths) {
    colX.push(accX);
    accX += w;
  }

  const topoCabecalho = 360;
  const headerBarH = 66;
  const rowGap = 14;
  const baseRowH = 128;

  const mensagemTexto = (elMensagemExportacao ? elMensagemExportacao.value : MENSAGEM_EXPORT_PADRAO).trim();

  // Separa aviso operacional e versículo (suporta ">", "---", aspas, ou fallback para Salmos 136:1)
  let avisoTexto = mensagemTexto;
  let versiculoTexto = "";
  let versiculoRef = "";
  const matchVers = mensagemTexto.match(/(?:>{1,2}|[-–—]{2,})?\s*["“]([^"”]+)["”](?:\s*[-–—]\s*(.+))?$/);
  if (matchVers) {
    avisoTexto = mensagemTexto.slice(0, matchVers.index).trim().replace(/[>–—-]+\s*$/, "").trim();
    versiculoTexto = `“${matchVers[1].trim()}”`;
    versiculoRef = (matchVers[2] || "").trim();
  } else {
    const matchSalmo = mensagemTexto.match(/[-–—]\s*(Salmos?\s+[\d:]+.*)$/i);
    if (matchSalmo) {
      avisoTexto = mensagemTexto.slice(0, matchSalmo.index).trim();
      versiculoRef = matchSalmo[1].trim();
      versiculoTexto = "“Deem graças ao Senhor, porque ele é bom. O seu amor dura para sempre!”";
    }
  }

  const tempCanvas = document.createElement("canvas");
  const tempCtx = tempCanvas.getContext("2d");

  const alturasRows = escalasDoMes.map((item) => {
    if (item.tipo !== "Santa Ceia") return baseRowH;
    const msgCeia = (item.mensagem || "").trim();
    if (!msgCeia) return 196;
    tempCtx.font = 'italic 600 22px Georgia, "Times New Roman", serif';
    const linhasCeia = quebrarLinhasCanvas(tempCtx, msgCeia, tableW - 160);
    return Math.max(216, 176 + linhasCeia.length * 30 + 26);
  });

  const totalTableH = headerBarH + 14 + alturasRows.reduce((acc, h) => acc + h + rowGap, 0);
  const footerBoxH = mensagemTexto ? 210 : 0;
  const altura = Math.max(1500, topoCabecalho + totalTableH + (footerBoxH ? footerBoxH + 56 : 30) + 74);

  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d");

  // Fundo azul-marinho elegante com gradiente vertical
  const bgGrad = ctx.createLinearGradient(0, 0, 0, altura);
  bgGrad.addColorStop(0, "#24160e");
  bgGrad.addColorStop(0.5, "#2f1e14");
  bgGrad.addColorStop(1, "#190f09");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, largura, altura);

  // Brilho suave dourado no topo
  const topGlow = ctx.createRadialGradient(largura / 2, 160, 20, largura / 2, 160, 480);
  topGlow.addColorStop(0, "rgba(218, 178, 92, 0.22)");
  topGlow.addColorStop(1, "rgba(218, 178, 92, 0)");
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, largura, 520);

  // Moldura sutil dourada nas bordas
  ctx.strokeStyle = "rgba(218, 178, 92, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(14, 14, largura - 28, altura - 28, 22);
  ctx.stroke();

  const logo = await carregarLogoCanvas([
    "logo-ad-abaete.png",
    "logo-ad-abaete.jpg",
    "logo-ad-bras.png",
    "Logo elegante A D com Brás_2.png",
    "Logo elegante A D com Brás.png"
  ]);

  // Medalhão circular do logo no topo
  const logoCenterY = 82;
  const logoRadius = 56;
  ctx.save();
  ctx.fillStyle = "rgba(28, 17, 10, 0.92)";
  ctx.strokeStyle = "#d9b05a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(largura / 2, logoCenterY, logoRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (logo) {
    ctx.beginPath();
    ctx.arc(largura / 2, logoCenterY, logoRadius - 5, 0, Math.PI * 2);
    ctx.clip();
    const ratio = logo.width / logo.height || 1;
    const drawH = logoRadius * 1.95;
    const drawW = drawH * ratio;
    ctx.drawImage(logo, largura / 2 - drawW / 2, logoCenterY - drawH / 2, drawW, drawH);
  }
  ctx.restore();

  // Subtítulo com ornamentos laterais
  ctx.textAlign = "center";
  ctx.fillStyle = "#e2c275";
  ctx.font = "600 18px Inter, system-ui, sans-serif";
  ctx.fillText("—  ORGANIZAÇÃO LITÚRGICA  •  AD TAUBATÉ - SP (BRÁS)  —", largura / 2, 168);

  // Título principal "ESCALA MENSAL"
  const goldGrad = ctx.createLinearGradient(0, 190, 0, 325);
  goldGrad.addColorStop(0, "#f5e3ad");
  goldGrad.addColorStop(0.5, "#d8af57");
  goldGrad.addColorStop(1, "#b4832c");

  ctx.fillStyle = "#f4efe4";
  ctx.font = '600 72px Fraunces, Georgia, "Times New Roman", serif';
  ctx.fillText("ESCALA MENSAL", largura / 2, 240);

  // Mês em destaque dourado com linhas laterais
  ctx.fillStyle = goldGrad;
  ctx.font = '600 84px Fraunces, Georgia, "Times New Roman", serif';
  const mesUpper = mesSelecionado.toUpperCase();
  ctx.fillText(mesUpper, largura / 2, 322);

  const mesW = ctx.measureText(mesUpper).width;
  ctx.strokeStyle = "rgba(218, 178, 92, 0.72)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(padX + 20, 298);
  ctx.lineTo(largura / 2 - mesW / 2 - 28, 298);
  ctx.moveTo(largura / 2 + mesW / 2 + 28, 298);
  ctx.lineTo(largura - padX - 20, 298);
  ctx.stroke();

  // Cabeçalho da tabela em azul-marinho com borda dourada
  const tableHeaderY = topoCabecalho;
  ctx.fillStyle = "#2b1b12";
  ctx.strokeStyle = "#d9b05a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(padX, tableHeaderY, tableW, headerBarH, 12);
  ctx.fill();
  ctx.stroke();

  const headers = ["DATA", "ABRIR", "FECHAR", "LATERAL", "FRENTE", "SERVIR A CEIA"];
  ctx.fillStyle = "#f0d38a";
  ctx.font = "600 20px Inter, system-ui, sans-serif";
  ctx.textBaseline = "middle";
  headers.forEach((h, i) => {
    ctx.textAlign = "center";
    ctx.fillText(h, colX[i] + colWidths[i] / 2, tableHeaderY + headerBarH / 2 + 1);
    if (i > 0) {
      ctx.strokeStyle = "rgba(218, 178, 92, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(colX[i], tableHeaderY + 14);
      ctx.lineTo(colX[i], tableHeaderY + headerBarH - 14);
      ctx.stroke();
    }
  });

  // Linhas da escala
  let y = tableHeaderY + headerBarH + 14;
  ctx.textBaseline = "alphabetic";

  escalasDoMes.forEach((item, idx) => {
    const hRow = alturasRows[idx] || baseRowH;
    const isCeia = item.tipo === "Santa Ceia";
    const mainH = isCeia ? 156 : hRow;

    // Cartão da linha
    ctx.save();
    if (isCeia) {
      const ceiaGrad = ctx.createLinearGradient(padX, y, padX + tableW, y + hRow);
      ceiaGrad.addColorStop(0, "#fdf6df");
      ceiaGrad.addColorStop(0.5, "#fbf1cf");
      ceiaGrad.addColorStop(1, "#f6e7b8");
      ctx.fillStyle = ceiaGrad;
      ctx.strokeStyle = "#d9a944";
      ctx.lineWidth = 2.5;
    } else {
      ctx.fillStyle = idx % 2 === 0 ? "#fbf7ef" : "#f4eee1";
      ctx.strokeStyle = "rgba(202, 184, 146, 0.65)";
      ctx.lineWidth = 1.5;
    }
    ctx.beginPath();
    ctx.roundRect(padX, y, tableW, hRow, 12);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Divisórias verticais discretas na área principal da linha
    ctx.strokeStyle = isCeia ? "rgba(184, 134, 42, 0.25)" : "rgba(180, 165, 138, 0.35)";
    ctx.lineWidth = 1.2;
    for (let i = 1; i < colX.length; i++) {
      ctx.beginPath();
      ctx.moveTo(colX[i], y + 18);
      ctx.lineTo(colX[i], y + mainH - 18);
      ctx.stroke();
    }

    // Coluna 0: DATA
    const cx0 = colX[0] + colWidths[0] / 2;
    ctx.textAlign = "center";
    ctx.fillStyle = "#122133";
    ctx.font = '700 29px Fraunces, Georgia, serif';
    ctx.fillText(item.dataFormatada || formatarDataBR(item.data), cx0, y + (isCeia ? 48 : 54));

    ctx.fillStyle = "#4d4a44";
    ctx.font = "600 18px Inter, system-ui, sans-serif";
    const diaUpper = (item.diaSemana || "").toUpperCase();
    ctx.fillText(isCeia ? `🏆 ${diaUpper}` : `📅 ${diaUpper}`, cx0, y + (isCeia ? 80 : 88));

    if (isCeia) {
      // Selo dourado "SANTA CEIA"
      ctx.fillStyle = "#b88224";
      ctx.beginPath();
      ctx.roundRect(colX[0] + 24, y + 94, colWidths[0] - 48, 30, 15);
      ctx.fill();
      ctx.fillStyle = "#fffaf0";
      ctx.font = "700 15px Inter, system-ui, sans-serif";
      ctx.fillText("SANTA CEIA", cx0, y + 114);

      ctx.fillStyle = "#5c4a26";
      ctx.font = "600 14px Inter, system-ui, sans-serif";
      ctx.fillText("1º Coríntios 11:23-26", cx0, y + 144);
    }

    // Coluna 1: ABRIR
    ctx.fillStyle = "#182433";
    ctx.font = '600 27px Fraunces, Georgia, serif';
    ctx.fillText(item.abrir || "-", colX[1] + colWidths[1] / 2, y + mainH / 2 + 9);

    // Coluna 2: FECHAR
    ctx.fillText(item.fechar || "-", colX[2] + colWidths[2] / 2, y + mainH / 2 + 9);

    // Coluna 3: LATERAL
    ctx.fillText(item.lateral || "-", colX[3] + colWidths[3] / 2, y + mainH / 2 + 9);

    // Coluna 4: FRENTE (quebra casal em duas linhas)
    const frenteStr = item.frente || "-";
    const partesFrente = frenteStr.includes("/") ? frenteStr.split("/").map((p) => p.trim()) : [frenteStr];
    const cx4 = colX[4] + colWidths[4] / 2;
    if (partesFrente.length >= 2) {
      ctx.fillText(partesFrente[0], cx4, y + mainH / 2 - 4);
      ctx.fillText(partesFrente[1], cx4, y + mainH / 2 + 28);
    } else {
      ctx.fillText(partesFrente[0], cx4, y + mainH / 2 + 9);
    }

    // Coluna 5: SERVIR A CEIA
    const cx5 = colX[5] + colWidths[5] / 2;
    if (isCeia) {
      const serventes = [item.servir1 || "-", item.servir2 || "-", item.servir3 || "-"];
      serventes.forEach((nome, sIdx) => {
        const sy = y + 40 + sIdx * 38;
        ctx.fillStyle = "#c0892b";
        ctx.beginPath();
        ctx.arc(colX[5] + 30, sy - 6, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fffaf0";
        ctx.font = "700 16px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(String(sIdx + 1), colX[5] + 30, sy - 1);

        ctx.textAlign = "left";
        ctx.fillStyle = "#182433";
        ctx.font = "600 22px Inter, system-ui, sans-serif";
        ctx.fillText(nome, colX[5] + 52, sy + 2);
      });
    } else {
      ctx.textAlign = "center";
      ctx.fillStyle = "#6c675d";
      ctx.font = "600 28px Inter, system-ui, sans-serif";
      ctx.fillText("—", cx5, y + mainH / 2 + 9);
    }

    // Mensagem da Santa Ceia dentro do card dourado
    if (isCeia) {
      const msgCeia = (item.mensagem || "").trim();
      if (msgCeia) {
        ctx.strokeStyle = "rgba(184, 134, 42, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(padX + 40, y + mainH + 4);
        ctx.lineTo(padX + tableW - 40, y + mainH + 4);
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = "#2b2416";
        ctx.font = 'italic 600 22px Georgia, "Times New Roman", serif';
        const linhasCeia = quebrarLinhasCanvas(ctx, msgCeia, tableW - 160);
        let msgY = y + mainH + 34;
        linhasCeia.forEach((linha) => {
          ctx.fillText(linha, largura / 2, msgY);
          msgY += 30;
        });
      }
    }

    y += hRow + rowGap;
  });

  // Rodapé em dois blocos (Aviso + Versículo)
  if (mensagemTexto) {
    const footerY = y + 20;
    const gapFooter = 24;
    const hasTwoCols = Boolean(versiculoTexto);
    const colW = hasTwoCols ? (tableW - gapFooter) / 2 : tableW;

    // Bloco esquerdo: Aviso
    ctx.fillStyle = "rgba(33, 21, 14, 0.92)";
    ctx.strokeStyle = "rgba(218, 178, 92, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(padX, footerY, colW, footerBoxH, 16);
    ctx.fill();
    ctx.stroke();

    // Ícone relógio circular dourado
    ctx.strokeStyle = "#d9b05a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(padX + 54, footerY + footerBoxH / 2, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(padX + 54, footerY + footerBoxH / 2 - 16);
    ctx.lineTo(padX + 54, footerY + footerBoxH / 2 + 2);
    ctx.lineTo(padX + 66, footerY + footerBoxH / 2 + 10);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#f2eee6";
    ctx.font = "500 20px Inter, system-ui, sans-serif";
    const linhasAviso = quebrarLinhasCanvas(ctx, avisoTexto || mensagemTexto, colW - 124);
    let avY = footerY + footerBoxH / 2 - ((linhasAviso.length - 1) * 26) / 2 + 6;
    linhasAviso.forEach((linha) => {
      ctx.fillText(linha, padX + 102, avY);
      avY += 26;
    });

    // Bloco direito: Versículo (sempre separado em caixa própria)
    if (hasTwoCols) {
      const rx = padX + colW + gapFooter;
      ctx.fillStyle = "rgba(33, 21, 14, 0.92)";
      ctx.strokeStyle = "rgba(218, 178, 92, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(rx, footerY, colW, footerBoxH, 16);
      ctx.fill();
      ctx.stroke();

      // Ícone de livro aberto dourado no topo do cartão do versículo
      const bx = rx + colW / 2;
      const by = footerY + 26;
      ctx.save();
      ctx.strokeStyle = "#d9b05a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx, by + 6);
      ctx.quadraticCurveTo(bx - 16, by - 2, bx - 34, by + 4);
      ctx.lineTo(bx - 34, by + 28);
      ctx.quadraticCurveTo(bx - 16, by + 22, bx, by + 30);
      ctx.quadraticCurveTo(bx + 16, by + 22, bx + 34, by + 28);
      ctx.lineTo(bx + 34, by + 4);
      ctx.quadraticCurveTo(bx + 16, by - 2, bx, by + 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx, by + 6);
      ctx.lineTo(bx, by + 30);
      ctx.stroke();
      ctx.restore();

      ctx.textAlign = "center";
      ctx.fillStyle = "#f2eee6";
      ctx.font = 'italic 500 22px Georgia, "Times New Roman", serif';
      const linhasVers = quebrarLinhasCanvas(ctx, versiculoTexto, colW - 60);
      let vY = footerY + 86;
      linhasVers.forEach((linha) => {
        ctx.fillText(linha, bx, vY);
        vY += 28;
      });
      if (versiculoRef) {
        ctx.fillStyle = "#e2c275";
        ctx.font = "600 18px Inter, system-ui, sans-serif";
        ctx.fillText(`— ${versiculoRef.toUpperCase()} —`, bx, footerY + footerBoxH - 22);
      }
    }
  }

  // Barra final com total de cultos
  ctx.textAlign = "center";
  ctx.fillStyle = "#d9c9a3";
  ctx.font = "600 19px Inter, system-ui, sans-serif";
  ctx.fillText(
    `TOTAL DE CULTOS / REUNIÕES: ${escalasDoMes.length}  •  ESCALA DA IGREJA`,
    largura / 2,
    altura - 42
  );

  try {
    const link = document.createElement("a");
    link.download = `escala-${mesSelecionado.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}.png`;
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
    "logo-ad-abaete.png",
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
