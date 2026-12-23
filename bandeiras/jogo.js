// O jogo de cartas usado pelos apps Bandeiras e Capitais. O que muda entre os dois está no MODO
// (declarado no index.html de cada um, antes deste arquivo); a lista de países vem de paises.js.

/* ---------- Revisão com intervalos (repetição espaçada) ----------
   Cada carta tem um nível. Acertou: sobe um nível e só volta depois do intervalo dele.
   Errou: volta ao nível 0 e reaparece daqui a 3 cartas, até acertar.
   Ordem: primeiro o que já está na hora de revisar, depois até 10 cartas novas por dia. */
const NOVAS_POR_DIA = 10;
const MINUTO = 60e3;
const DIAS_DO_NIVEL = [0, 0, 1, 3, 7, 14, 30]; // nível 1 volta em 10 minutos; do 2 em diante, em dias
const NIVEL_MAX = DIAS_DO_NIVEL.length - 1;
const APRENDIDA = 3;     // nível 3 = acertou em dois dias diferentes
const ESPERA_ERRO = 3;   // cartas entre um erro e a nova tentativa
const VIRADA = 4 * 3600e3; // o "dia" vira às 4 da manhã, para quem joga de madrugada

const PAISES = window.PAISES;
const $ = id => document.getElementById(id);
const FILTROS = ["Todos", ...new Set(PAISES.map(p => p.continente))];
const pais = codigo => PAISES.find(p => p.codigo === codigo);
const imagem = codigo => `${MODO.imagens}${codigo}.svg`;
const chave = nome => `${MODO.chave}:${nome}`;
const le = k => { try { return JSON.parse(localStorage.getItem(chave(k))); } catch { return null; } };
const grava = (k, v) => { try { localStorage.setItem(chave(k), JSON.stringify(v)); } catch {} };

// placar eterno: nunca zera, soma todas as rodadas dos dois modos
let vida = le("vida");
if (!vida || !(vida.a >= 0) || !(vida.e >= 0)) vida = { a: 0, e: 0 };

let modo = le("modo") === "livre" ? "livre" : "revisao";

// Treino livre: baralho embaralhado, cada carta uma vez por rodada.
// "marcas" guarda o que foi respondido em cada carta, para o botão ← poder corrigir.
let est = le("estado");
const valido = e => e && FILTROS.includes(e.filtro) && Array.isArray(e.ordem) && e.ordem.length
  && e.ordem.every(pais) && e.pos >= 0 && e.pos <= e.ordem.length;
if (!valido(est)) est = novoBaralho("Todos");
if (!Array.isArray(est.marcas) || est.marcas.length !== est.ordem.length) est.marcas = est.ordem.map(() => null);

let filtro = le("filtro");
if (!FILTROS.includes(filtro)) filtro = est.filtro;

// Revisão: nível e data da próxima revisão de cada carta já vista, e quantas novas entraram hoje
let srs = le("revisao");
if (!srs || typeof srs.cartas !== "object" || srs.cartas === null) srs = { cartas: {} };
srs.limite = srs.limite || NOVAS_POR_DIA;
srs.novas = srs.novas || 0;
if (srs.atual && !pais(srs.atual)) srs.atual = null;
// só desta sessão: contagem de cartas, quando cada carta errada pode voltar, e o histórico do botão ←
let passo = 0, destaque = null;
const adiada = {};
const historico = [];

const salva = () => {
  grava("vida", vida); grava("modo", modo); grava("filtro", filtro); grava("estado", est); grava("revisao", srs);
};

function novoBaralho(f) {
  const ordem = PAISES.filter(p => f === "Todos" || p.continente === f).map(p => p.codigo);
  for (let i = ordem.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
  }
  return { filtro: f, ordem, pos: 0, revelada: false, marcas: ordem.map(() => null) };
}

/* ---------- datas ---------- */
const diaDe = t => { const d = new Date(t - VIRADA); return [d.getFullYear(), d.getMonth(), d.getDate()]; };
const chaveDoDia = t => diaDe(t).join("-");
function dataDaRevisao(nivel, agora) {
  if (nivel <= 1) return agora + 10 * MINUTO;
  const [a, m, d] = diaDe(agora);
  return new Date(a, m, d + DIAS_DO_NIVEL[nivel], 4).getTime();
}
function quando(t) {
  const agora = Date.now(), falta = t - agora;
  if (falta < 60 * MINUTO) return `daqui a ${Math.max(1, Math.round(falta / MINUTO))} min`;
  const dias = Math.round((new Date(...diaDe(t)) - new Date(...diaDe(agora))) / 864e5);
  if (dias === 0) return `hoje às ${new Date(t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
  return dias === 1 ? "amanhã" : `em ${dias} dias`;
}

/* ---------- Revisão: o que mostrar agora ---------- */
const noFiltro = p => filtro === "Todos" || p.continente === filtro;
function situacao() {
  const hoje = chaveDoDia(Date.now());
  if (srs.dia !== hoje) { srs.dia = hoje; srs.novas = 0; srs.limite = NOVAS_POR_DIA; }
  const agora = Date.now();
  const pool = PAISES.filter(noFiltro);
  const vencidas = [], adiadas = [], novas = [];
  let aprendidas = 0, proximaVez = Infinity;
  for (const p of pool) {
    const c = srs.cartas[p.codigo];
    if (!c) { novas.push(p.codigo); continue; }
    if (c.n >= APRENDIDA) aprendidas++;
    if (adiada[p.codigo] > passo) adiadas.push(p.codigo);
    else if (c.prox <= agora) vencidas.push(p.codigo);
    else proximaVez = Math.min(proximaVez, c.prox);
  }
  // as que você errou primeiro, depois as mais atrasadas
  vencidas.sort((a, b) => (srs.cartas[a].n > 0) - (srs.cartas[b].n > 0) || srs.cartas[a].prox - srs.cartas[b].prox);
  adiadas.sort((a, b) => adiada[a] - adiada[b]);
  const novasLiberadas = Math.max(0, Math.min(novas.length, srs.limite - srs.novas));
  return { pool, vencidas, adiadas, novas, novasLiberadas, aprendidas, proximaVez,
    paraHoje: vencidas.length + adiadas.length + novasLiberadas };
}
function escolhe(evitar) {
  const s = situacao();
  const outra = c => c !== evitar;
  const vencida = s.vencidas.find(outra);
  if (vencida) return vencida;
  if (s.novasLiberadas) return s.novas[Math.floor(Math.random() * s.novas.length)];
  // só sobrou carta errada esperando a vez: mostra mesmo assim, para não parar no meio
  return s.adiadas.find(outra) || s.vencidas[0] || s.adiadas[0] || null;
}

function marcaRevisao(tipo) {
  const cod = srs.atual, agora = Date.now();
  const antes = srs.cartas[cod] ? { ...srs.cartas[cod] } : null;
  historico.push({ cod, antes, tipo, novas: srs.novas, adiada: adiada[cod] });
  if (historico.length > 30) historico.shift();
  const c = antes ? { ...antes } : { n: 0, prox: 0, vistas: 0, erros: 0 };
  if (!antes) srs.novas++;
  c.vistas++;
  if (tipo === "a") {
    // nova acertada de primeira já vai para amanhã; quem errou há pouco volta em 10 minutos
    c.n = antes ? Math.min(c.n + 1, NIVEL_MAX) : 2;
    c.prox = dataDaRevisao(c.n, agora);
    delete adiada[cod];
  } else {
    c.n = 0; c.erros++; c.prox = agora;
    adiada[cod] = passo + 1 + ESPERA_ERRO;
  }
  srs.cartas[cod] = c;
  vida[tipo]++; passo++; destaque = null;
  srs.atual = escolhe(cod); srs.revelada = false;
}
function desfazRevisao() {
  const h = historico.pop();
  if (!h) return;
  if (h.antes) srs.cartas[h.cod] = h.antes; else delete srs.cartas[h.cod];
  srs.novas = h.novas;
  if (h.adiada === undefined) delete adiada[h.cod]; else adiada[h.cod] = h.adiada;
  vida[h.tipo]--; passo--;
  srs.atual = h.cod; srs.revelada = true; destaque = h.tipo;
}

/* ---------- desenho ---------- */
const img = $("bandeira");
img.addEventListener("load", () => img.classList.add("pronta"));
const preCarregadas = new Set();
function preCarrega(codigos) {
  for (const c of codigos) {
    if (preCarregadas.has(c)) continue;
    preCarregadas.add(c);
    new Image().src = imagem(c);
  }
}

function desenhaPlacar(pular) {
  $("vidaA").textContent = vida.a.toLocaleString("pt-BR");
  $("vidaE").textContent = vida.e.toLocaleString("pt-BR");
  const total = vida.a + vida.e;
  $("vidaPct").textContent = total ? `${Math.round(vida.a / total * 100)}%` : "";
  if (pular) {
    const b = $(pular === "a" ? "vidaA" : "vidaE");
    b.classList.remove("pula"); void b.offsetWidth; b.classList.add("pula");
  }
}

function mostraBotoes(lista) {
  for (const id of ["revelar", "errei", "acertei", "denovo", "maisNovas", "irLivre"]) $(id).hidden = !lista.includes(id);
}

function desenha(animar) {
  for (const b of $("modos").children) b.setAttribute("aria-pressed", b.dataset.modo === modo);
  for (const b of $("filtros").children) b.setAttribute("aria-pressed", b.dataset.filtro === filtro);
  const onde = filtro === "Todos" ? "" : ` da ${filtro}`;
  let p, revelada, marca, etiqueta = null;

  if (modo === "revisao") {
    if (!srs.atual || !noFiltro(pais(srs.atual))) { srs.atual = escolhe(); srs.revelada = false; }
    const s = situacao();
    $("contador").innerHTML = `Para hoje: <b>${s.paraHoje}</b>`;
    $("barra").style.width = `${s.aprendidas / s.pool.length * 100}%`;
    $("aprendidas").hidden = false;
    $("aprendidas").innerHTML = `<b>${s.aprendidas}</b>/${s.pool.length} aprendidas`;
    $("anterior").disabled = !srs.revelada && !historico.length;
    if (!srs.atual) {
      // nada para hoje
      $("palco").hidden = true; $("fim").hidden = false;
      $("fimIcone").textContent = "🎉";
      $("fimTitulo").textContent = "Tudo em dia!";
      const prox = s.proximaVez < Infinity ? ` A próxima revisão é ${quando(s.proximaVez)}.` : "";
      $("fimTexto").textContent = s.novas.length
        ? `Você revisou tudo o que tinha para hoje.${prox}`
        : `Você já viu todas as ${MODO.itens}${onde}. Agora é só revisar.${prox}`;
      const mais = Math.min(NOVAS_POR_DIA, s.novas.length);
      $("maisNovas").textContent = `+${mais} ${mais === 1 ? "nova" : "novas"}`;
      mostraBotoes(s.novas.length ? ["maisNovas", "irLivre"] : ["irLivre"]);
      salva();
      return;
    }
    p = pais(srs.atual); revelada = srs.revelada; marca = destaque;
    const c = srs.cartas[p.codigo];
    etiqueta = !c ? ["nova", "nova"] : c.n === 0 ? ["de novo", "denovo"] : ["revisão", ""];
    preCarrega(s.vencidas.slice(0, 3));
  } else {
    const total = est.ordem.length;
    const acabou = est.pos >= total;
    $("contador").textContent = `${Math.min(est.pos + 1, total)} / ${total}`;
    $("barra").style.width = `${(est.pos + (est.revelada || acabou ? 1 : 0)) / total * 100}%`;
    $("aprendidas").hidden = true;
    $("anterior").disabled = est.pos === 0 && !est.revelada;
    if (acabou) {
      $("palco").hidden = true; $("fim").hidden = false;
      $("fimIcone").textContent = "🏁";
      $("fimTitulo").textContent = `Você viu as ${total} ${MODO.itens}${onde}!`;
      const a = est.marcas.filter(m => m === "a").length, e = est.marcas.filter(m => m === "e").length;
      $("fimTexto").textContent = `Nesta rodada: ${a} ${a === 1 ? "acerto" : "acertos"} e ${e} ${e === 1 ? "erro" : "erros"}.`;
      mostraBotoes(["denovo"]);
      salva();
      return;
    }
    p = pais(est.ordem[est.pos]); revelada = est.revelada; marca = est.marcas[est.pos];
    preCarrega(est.ordem.slice(est.pos + 1, est.pos + 4));
  }

  $("palco").hidden = false; $("fim").hidden = true;
  mostraBotoes(revelada ? ["errei", "acertei"] : ["revelar"]);
  const src = imagem(p.codigo);
  if (img.getAttribute("src") !== src) {
    img.classList.remove("pronta");
    img.src = src;
    if (img.complete && img.naturalWidth) img.classList.add("pronta");
  }
  if (animar) {
    $("moldura").classList.remove("entra");
    void $("moldura").offsetWidth;
    $("moldura").classList.add("entra");
  }
  $("etiqueta").hidden = !etiqueta;
  if (etiqueta) { $("etiqueta").textContent = etiqueta[0]; $("etiqueta").className = `etiqueta ${etiqueta[1]}`; }
  $("pergunta").hidden = !MODO.pergunta;
  if (MODO.pergunta) $("pergunta").textContent = MODO.pergunta(p);

  const r = $("resposta");
  if (revelada) {
    const [grande, pequeno] = MODO.resposta(p);
    r.innerHTML = '<div class="nome"></div><div class="detalhe"></div>';
    r.querySelector(".nome").textContent = grande;
    r.querySelector(".detalhe").textContent = pequeno || "";
  } else {
    r.innerHTML = '<div class="interrogacao">?</div>';
  }
  // ao voltar para uma carta já respondida, mostra o que foi marcado
  $("acertei").classList.toggle("escolhido", marca === "a");
  $("errei").classList.toggle("escolhido", marca === "e");
  salva();
}

/* ---------- ações ---------- */
// evita que um toque duplo conte duas vezes
let ultimoToque = 0;
function rapidoDemais() {
  const agora = Date.now();
  if (agora - ultimoToque < 250) return true;
  ultimoToque = agora;
  return false;
}
const cartaNaTela = () => !$("palco").hidden;
const estaRevelada = () => modo === "revisao" ? srs.revelada : est.revelada;

function revela() {
  if (rapidoDemais() || !cartaNaTela()) return;
  if (estaRevelada()) { // já revelada: lembra que falta dizer se acertou
    $("acoes").classList.remove("chama"); void $("acoes").offsetWidth; $("acoes").classList.add("chama");
    return;
  }
  if (modo === "revisao") srs.revelada = true; else est.revelada = true;
  desenha(false);
}
function marca(tipo) {
  if (rapidoDemais() || !cartaNaTela() || !estaRevelada()) return;
  if (modo === "revisao") marcaRevisao(tipo);
  else {
    const antes = est.marcas[est.pos];
    if (antes) vida[antes]--; // corrigindo uma carta que já tinha sido respondida
    vida[tipo]++;
    est.marcas[est.pos] = tipo;
    est.pos++; est.revelada = false;
  }
  desenhaPlacar(tipo); desenha(true);
}
function volta() {
  if (modo === "revisao") {
    if (srs.revelada && srs.atual) srs.revelada = false;
    else desfazRevisao();
  } else {
    if (est.revelada && est.pos < est.ordem.length) est.revelada = false;
    else if (est.pos > 0) { est.pos--; est.revelada = true; }
  }
  desenhaPlacar(); desenha(false);
}
function mudaFiltro(f) {
  filtro = f;
  if (modo === "revisao") { srs.atual = escolhe(); srs.revelada = false; }
  else est = novoBaralho(f);
  desenha(true);
}
function mudaModo(m) {
  modo = m;
  if (m === "livre" && est.filtro !== filtro) est = novoBaralho(filtro);
  desenha(true);
}

$("filtros").innerHTML = FILTROS.map(f => `<button type="button" data-filtro="${f}">${f}</button>`).join("");
$("filtros").addEventListener("click", ev => {
  const b = ev.target.closest("button");
  if (b && b.dataset.filtro !== filtro) mudaFiltro(b.dataset.filtro);
});
$("modos").addEventListener("click", ev => {
  const b = ev.target.closest("button");
  if (b && b.dataset.modo !== modo) mudaModo(b.dataset.modo);
});
$("palco").addEventListener("click", revela);
$("revelar").addEventListener("click", revela);
$("acertei").addEventListener("click", () => marca("a"));
$("errei").addEventListener("click", () => marca("e"));
$("anterior").addEventListener("click", volta);
$("denovo").addEventListener("click", () => { est = novoBaralho(filtro); desenha(true); });
$("maisNovas").addEventListener("click", () => {
  srs.limite = srs.novas + NOVAS_POR_DIA;
  srs.atual = escolhe(); srs.revelada = false;
  desenha(true);
});
$("irLivre").addEventListener("click", () => mudaModo("livre"));
// teclado: espaço revela, A acertei, E errei, ← volta
document.addEventListener("keydown", ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const k = ev.key.toLowerCase();
  if ((k === " " || k === "enter") && ev.target.tagName !== "BUTTON") { ev.preventDefault(); revela(); }
  else if (k === "a" || k === "arrowright") marca("a");
  else if (k === "e") marca("e");
  else if (k === "arrowleft" || k === "backspace") { ev.preventDefault(); volta(); }
});
// na tela "Tudo em dia", confere de tempos em tempos se alguma carta voltou a vencer
const confere = () => { if (modo === "revisao" && !srs.atual) desenha(true); };
setInterval(confere, 20e3);
document.addEventListener("visibilitychange", () => { if (!document.hidden) confere(); });

desenhaPlacar();
desenha(true);
