// Base comum dos jogos de juntos/. Cuida da abertura, da dica, do canteiro, do som e da festa do final.
// Cada jogo só cuida do palco:
//
//   Juntos.jogo({
//     nome, frase,                       // título e uma frase de como se joga
//     capa: "🧺",                        // emoji ou um <svg>…</svg>
//     cor: "var(--rosa)",                // cor clara da capa
//     calmo: "3 pares", desafio: "8 pares", // o que muda em cada nível
//     comecar(nivel, palco) { … }        // nivel é "calmo" ou "desafio"; palco é um <div> vazio
//   });
//
// Dentro de comecar():
//   Juntos.etapas(n)          prepara n brotos no canteiro (4 a 12)
//   Juntos.diga("…")          troca a frase grande do topo
//   Juntos.dica(fn)           fn mostra a dica; roda no botão "Dica" e sozinha depois de um tempo parado
//   Juntos.acertou(el)        abre uma flor, toca uma nota, solta pétalas em el e ignora toques por um instante
//   Juntos.quase(errado, certo) apaga a opção errada e destaca a certa, sem som e sem bronca
//   Juntos.terminou({ frase, cena }) festa do final; cena (html, opcional) entra no lugar do jardim
//   Juntos.depois(ms, fn)     setTimeout que é cancelado se a partida acabar ou recomeçar
//   Juntos.embaralha(lista), Juntos.sorteia(lista, n)
const Juntos = (() => {
  const guarda = {
    le(chave, padrao) { try { return JSON.parse(localStorage.getItem("juntos:" + chave)) ?? padrao; } catch { return padrao; } },
    poe(chave, valor) { try { localStorage.setItem("juntos:" + chave, JSON.stringify(valor)); } catch {} },
  };
  const calmoVisual = matchMedia("(prefers-reduced-motion: reduce)");
  const cria = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  function embaralha(lista) {
    const l = [...lista];
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }
  const sorteia = (lista, n) => embaralha(lista).slice(0, n);

  // ---------- flores ----------
  const volta = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join("");
  const margarida = (cor, miolo) => volta(9, a => `<ellipse cx="30" cy="14" rx="6.5" ry="13" fill="${cor}" stroke="#0002" transform="rotate(${a} 30 28)"/>`) + `<circle cx="30" cy="28" r="8.5" fill="${miolo}"/>`;
  const girassol = (cor, miolo) => volta(14, a => `<path d="M30 0Q37 12 30 22Q23 12 30 0Z" fill="${cor}" stroke="#0002" transform="rotate(${a} 30 28)"/>`) + `<circle cx="30" cy="28" r="12" fill="${miolo}"/><circle cx="30" cy="28" r="6" fill="#0003"/>`;
  const tulipa = (cor, escura) => `<path d="M10 10Q18 14 20 20Q25 6 30 2Q35 6 40 20Q42 14 50 10Q54 44 30 46Q6 44 10 10Z" fill="${cor}"/><path d="M20 20Q25 6 30 2Q35 6 40 20Q40 38 30 46Q20 38 20 20Z" fill="${escura}"/>`;
  const rosa = (cor, escura) => volta(5, a => `<circle cx="30" cy="15" r="13" fill="${cor}" stroke="#0001" transform="rotate(${a} 30 28)"/>`) + `<circle cx="30" cy="28" r="13" fill="${escura}"/><path d="M23 29q7-10 13-1q-3 9-9 4" fill="none" stroke="#fff9" stroke-width="2.5" stroke-linecap="round"/>`;
  const FLORES = [margarida("#fff", "#f5b400"), tulipa("#e8455f", "#c92a47"), girassol("#ffbf1f", "#6b3d17"), rosa("#f48fb1", "#e0567f"),
    margarida("#b48be8", "#ffd35c"), tulipa("#ff9b3d", "#ec7a14"), rosa("#ff8a70", "#e25a40"), margarida("#ff7fa3", "#fff0b8")];
  const flor = (i, broto = false) => `<svg class="j-flor${broto ? " broto" : ""}" style="--i:${i}" viewBox="0 0 60 90" aria-hidden="true">
    <g class="j-talo"><path d="M30 90V30" stroke="#2f7d3b" stroke-width="5" stroke-linecap="round"/><path d="M30 74Q14 74 10 58Q26 58 30 74Z" fill="#3f9a4b"/><path d="M30 66Q46 66 50 50Q34 50 30 66Z" fill="#57b061"/><ellipse class="j-botaozinho" cx="30" cy="30" rx="8" ry="15" fill="#57b061"/></g>
    <g class="j-petalas">${FLORES[i % FLORES.length]}</g></svg>`;

  // ---------- som: notas suaves que sobem a cada acerto ----------
  let somLigado = guarda.le("som", true), audio;
  const NOTAS = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175];
  function nota(freq, quando = 0, dura = .9) {
    if (!somLigado) return;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state !== "running") audio.resume();
      const t = audio.currentTime + quando;
      for (const [mult, vol] of [[1, .13], [2, .035]]) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = "sine"; o.frequency.value = freq * mult;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dura);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dura);
      }
    } catch {}
  }

  // ---------- pétalas ----------
  const CORES = ["#f48fb1", "#ffbf1f", "#e8455f", "#b48be8", "#ff9b3d", "#fff"];
  function petala(x, y, quadros, opcoes) {
    const p = document.createElement("i"), lado = 12 + Math.random() * 12;
    p.className = "j-petala";
    p.style.cssText = `left:${x}px;top:${y}px;width:${lado}px;height:${lado}px;background:${CORES[Math.floor(Math.random() * CORES.length)]}`;
    document.body.append(p);
    p.animate(quadros, { fill: "both", ...opcoes }).onfinish = () => p.remove();
  }
  function solta(el) {
    if (!el || calmoVisual.matches) return;
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * 6.28, d = 50 + Math.random() * 70;
      petala(x, y, [{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: .6 },
        { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 50}px) rotate(${Math.random() * 540}deg)`, opacity: 0 }], { duration: 1000, easing: "cubic-bezier(.2,.8,.4,1)" });
    }
  }
  function chuva() {
    if (calmoVisual.matches) return;
    for (let i = 0; i < 42; i++) {
      const x = Math.random() * innerWidth, vai = (Math.random() - .5) * 140;
      petala(x, -30, [{ transform: "none", opacity: 1 }, { transform: `translate(${vai}px,${innerHeight * .9}px) rotate(${Math.random() * 700}deg)`, opacity: 1, offset: .9 }, { transform: `translate(${vai}px,${innerHeight + 40}px) rotate(720deg)`, opacity: 0 }],
        { duration: 2600 + Math.random() * 1800, delay: Math.random() * 1400, easing: "linear" });
    }
  }

  // ---------- partida ----------
  let jogoAtual, nivel, raiz, palco, frase, canteiro, aviso, feitas = 0, total = 0, mostraDica = null, esperaDica, travaAte = 0;
  const relogios = new Set();
  function depois(ms, fn) { const id = setTimeout(() => { relogios.delete(id); fn(); }, ms); relogios.add(id); return id; }
  function limpa() { relogios.forEach(clearTimeout); relogios.clear(); clearTimeout(esperaDica); mostraDica = null; travaAte = 0; }
  function contaParado() {
    clearTimeout(esperaDica);
    if (mostraDica) esperaDica = setTimeout(() => mostraDica?.(), nivel === "calmo" ? 7000 : 15000);
  }
  function dica(fn) { mostraDica = fn; contaParado(); }
  const diga = texto => { frase.textContent = texto; };
  const trava = ms => { travaAte = Math.max(travaAte, performance.now() + ms); };
  // um toque duplo (ou a mão que treme) logo depois de um acerto ou de uma troca de tela não conta
  addEventListener("click", ev => {
    if (performance.now() < travaAte && ev.target.closest?.(".j-jogo button, .j-fim a")) { ev.preventDefault(); ev.stopImmediatePropagation(); }
    else contaParado();
  }, true);

  function etapas(n) {
    total = n; feitas = 0;
    canteiro.innerHTML = Array.from({ length: n }, (_, i) => flor(i, true)).join("");
  }
  const ELOGIOS = ["Isso mesmo!", "Muito bem!", "Que beleza!", "Boa!"];
  function acertou(el) {
    canteiro.children[feitas]?.classList.remove("broto");
    nota(NOTAS[Math.min(feitas, NOTAS.length - 1)]);
    nota(NOTAS[Math.min(feitas + 2, NOTAS.length - 1)], .1);
    aviso.textContent = `${ELOGIOS[feitas % ELOGIOS.length]} ${feitas + 1} de ${total}.`;
    feitas++;
    solta(el);
    trava(500);
    dica(null);
  }
  function quase(errado, certo) {
    errado?.classList.add("apagado");
    certo?.classList.add("dica");
    aviso.textContent = "A resposta está destacada.";
  }

  function terminou({ frase: texto = "Você completou tudo.", cena } = {}) {
    limpa();
    const plantadas = guarda.le("jardim", 0) + 1;
    guarda.poe("jardim", plantadas);
    raiz.innerHTML = `<section class="j-fim"><div class="j-cena">${cena || `<div class="j-sol"></div><div class="j-morro"></div><div class="j-canteirao">${Array.from({ length: Math.min(total || 6, 9) }, (_, i) => flor(i)).join("")}</div>`}</div>
      <h1 tabindex="-1" style="outline:none">Que beleza!</h1><p class="j-texto"></p><button type="button" class="j-botao">Jogar de novo</button><a class="j-botao claro" href="../">Ver meu jardim</a></section>`;
    raiz.querySelector(".j-texto").textContent = `${texto} Mais uma flor no seu jardim!`;
    raiz.querySelector("button").onclick = () => comeca(nivel);
    [262, 330, 392, 523, 659, 784].forEach((f, i) => nota(f, i * .13, 1.6));
    chuva();
    scrollTo(0, 0);
    raiz.querySelector("h1").focus({ preventScroll: true });
    trava(900);
  }

  function comeca(n) {
    limpa();
    nivel = n;
    raiz.innerHTML = `<header class="j-topo"><a href="../">← Início</a><button type="button">💡 Dica</button></header>
      <h1 class="j-frase" tabindex="-1" aria-live="polite"></h1><div class="j-palco"></div><div class="j-canteiro" aria-hidden="true"></div><p class="j-so-leitor" aria-live="polite"></p>`;
    [frase, palco, canteiro, aviso] = [".j-frase", ".j-palco", ".j-canteiro", ".j-so-leitor"].map(s => raiz.querySelector(s));
    raiz.querySelector(".j-topo button").onclick = () => mostraDica?.();
    trava(500);
    jogoAtual.comecar(n, palco);
    scrollTo(0, 0);
    frase.focus({ preventScroll: true });
  }

  function abertura() {
    limpa();
    const j = jogoAtual;
    raiz.innerHTML = `<header class="j-topo"><a href="../">← Início</a></header><section class="j-abre"><div class="j-capa" aria-hidden="true">${j.capa}</div><h1></h1><p></p>
      <button type="button" class="j-botao" data-nivel="calmo"><span>Calmo<small></small></span></button><button type="button" class="j-botao claro" data-nivel="desafio"><span>Com desafio<small></small></span></button>
      <button type="button" class="j-som"></button></section>`;
    raiz.querySelector("h1").textContent = j.nome;
    raiz.querySelector("p").textContent = j.frase;
    for (const b of raiz.querySelectorAll("[data-nivel]")) {
      b.querySelector("small").textContent = j[b.dataset.nivel];
      b.onclick = () => { nota(392); comeca(b.dataset.nivel); };
    }
    const som = raiz.querySelector(".j-som"), escreve = () => { som.textContent = somLigado ? "🔔 Som ligado" : "🔕 Som desligado"; };
    escreve();
    som.onclick = () => { somLigado = !somLigado; guarda.poe("som", somLigado); escreve(); nota(523); };
  }

  function jogo(config) {
    jogoAtual = config;
    raiz = cria('<main class="j-jogo"></main>');
    raiz.style.setProperty("--tom", config.cor || "var(--folha)");
    document.body.prepend(raiz);
    abertura();
  }

  return { jogo, etapas, diga, dica, acertou, quase, terminou, depois, trava, embaralha, sorteia, cria, flor, plantadas: () => guarda.le("jardim", 0) };
})();
