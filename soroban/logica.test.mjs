// Testa a parte sem tela do soroban: o trecho entre <logica> e </logica> do index.html. Rodar: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const html = readFileSync(join(import.meta.dirname, "index.html"), "utf8");
const trecho = html.match(/\/\/ <logica>[^\n]*\n([\s\S]*?)\/\/ <\/logica>/);
assert.ok(trecho, "Não achei as marcas <logica> e </logica> em soroban/index.html.");
const L = new Function(`${trecho[1]}
  return { planejar, NIVEIS, proxima, ANZAN, gerarAnzan, FOTO, gerarFoto, escada, pedacosMult, passosDiv, NIVEIS_MD, gerarContaMD, ANZAN_MD, gerarMD };`)();

// faz os movimentos no "ábaco" e devolve o número que ficou nele
function move(a, passos) {
  const d = String(a).split("").reverse().map(Number);
  for (const { m } of passos) for (const { p, to } of m) {
    assert.ok(Number.isInteger(to) && to >= 0 && to <= 9, `haste ${p} mostraria ${to}`);
    d[p] = to;
  }
  return d.reduce((s, x, p) => s + (x || 0) * 10 ** p, 0);
}
const confere = (a, op, b) => {
  const certo = op === "+" ? a + b : a - b, plano = L.planejar(a, op, b);
  assert.equal(plano.r, certo, `${a} ${op} ${b}: resultado`);
  assert.equal(move(a, plano.passos), certo, `${a} ${op} ${b}: os movimentos terminam no número errado`);
};
const VEZES = 2000;
const digitos = x => String(x).length;

test("somar e tirar: os movimentos chegam ao resultado", () => {
  for (let a = 0; a <= 299; a++) for (let b = 1; b <= 299; b++) {
    confere(a, "+", b);
    if (a >= b) confere(a, "-", b);
  }
  for (const [a, op, b] of [[9999, "+", 1], [10000, "-", 1], [4995, "+", 5], [90909, "+", 9191], [100000, "-", 99999]]) confere(a, op, b);
});

test("técnica certa em cada conta", () => {
  for (const [a, op, b, tec] of [[2, "+", 2, "direto"], [4, "+", 1, "amigo5"], [9, "+", 1, "amigo10"], [7, "-", 2, "direto"], [5, "-", 1, "amigo5"], [10, "-", 1, "amigo10"]])
    assert.ok(L.planejar(a, op, b).tec.has(tec), `${a} ${op} ${b} deveria usar ${tec}`);
});

test("treino encadeado respeita o limite e as técnicas proibidas do nível", () => {
  for (const N of L.NIVEIS) for (const soSomas of [false, true]) {
    let t = 0;
    for (let i = 0; i < 500; i++) {
      const c = L.proxima(t, N, soSomas);
      if (c.op === "zero") { t = 0; continue; }
      assert.equal(c.r, c.op === "+" ? t + c.b : t - c.b);
      assert.ok(c.r >= 0 && c.r <= N.max, `${N.nome}: total ${c.r}`);
      if (soSomas) assert.equal(c.op, "+");
      for (const x of N.proibe || []) assert.ok(!L.planejar(t, c.op, c.b).tec.has(x), `${N.nome}: ${t} ${c.op} ${c.b} usa ${x}`);
      assert.equal(move(t, c.passos), c.r);
      t = c.r;
    }
  }
});

test("multiplicar: a soma dos pedaços é o produto", () => {
  for (let a = 1; a <= 999; a++) for (const b of [2, 7, 9, 10, 11, 25, 60, 99, 105])
    assert.equal(L.pedacosMult(a, b).reduce((s, x) => s + x.v, 0), a * b, `${a} × ${b}`);
});

test("dividir: quociente e resto certos, casa por casa", () => {
  for (let d = 2; d <= 99; d++) for (let q = 1; q <= 199; q++) for (const resto of [0, d - 1]) {
    const a = q * d + resto, passos = L.passosDiv(a, d);
    assert.equal(passos.reduce((s, x) => s + x.qd * 10 ** x.p, 0), q, `${a} ÷ ${d}: quociente`);
    assert.equal(passos.at(-1).depois, resto, `${a} ÷ ${d}: resto`);
    for (const x of passos) assert.ok(x.qd >= 0 && x.qd <= 9 && x.depois === x.antes - x.sub, `${a} ÷ ${d}: casa ${x.p}`);
  }
});

test("contas sorteadas: tamanho certo, total nunca negativo, divisão exata", () => {
  for (const N of L.ANZAN) for (let i = 0; i < 200; i++) {
    const nums = L.gerarAnzan(N, true);
    let t = 0;
    assert.equal(nums.length, N.qtd);
    for (const x of nums) { assert.equal(digitos(Math.abs(x)), N.dig); t += x; assert.ok(t >= 0, nums.join(" ")); }
  }
  for (const N of L.FOTO) for (let i = 0; i < 200; i++) assert.equal(digitos(L.gerarFoto(N)), N.dig);
  for (const N of L.NIVEIS_MD) for (let i = 0; i < VEZES; i++) {
    const c = L.gerarContaMD(N);
    if (c.tipo === "div") assert.equal(c.a % c.d, 0, `${c.a} ÷ ${c.d}`);
  }
  for (const N of L.ANZAN_MD) for (let i = 0; i < VEZES; i++) {
    const c = L.gerarMD(N);
    assert.equal(c.op === "×" ? c.a * c.b : c.a / c.b, c.r, `${c.a} ${c.op} ${c.b}`);
  }
});

test("níveis: 3 acertos seguidos sobem, 2 erros seguidos descem", () => {
  const E = { nivel: 0, melhor: 0, seguidos: 0, erros: 0 };
  const joga = (...r) => { for (const certo of r) L.escada(E, certo, 2); return E.nivel; };
  assert.equal(joga(true, true), 0);
  assert.equal(joga(true), 1);
  assert.equal(joga(false, true, false), 1);
  assert.equal(joga(false), 0);
  assert.equal(joga(false, false), 0);
  assert.equal(joga(...Array(12).fill(true)), 2);
  assert.equal(E.melhor, 2);
});
