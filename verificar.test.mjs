// Confere as regras do site em todas as páginas. Rodar: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const RAIZ = import.meta.dirname;
// pelo git, para ignorar o que o .gitignore ignora; -o inclui arquivo novo ainda não commitado
const arquivos = execFileSync("git", ["ls-files", "-coz", "--exclude-standard"], { cwd: RAIZ, encoding: "utf8" })
  .split("\0").filter(a => a && existsSync(join(RAIZ, a)));
const le = a => readFileSync(join(RAIZ, a), "utf8");
const paginas = arquivos.filter(a => a.endsWith(".html"));
const semErros = erros => assert.ok(!erros.length, "\n" + erros.join("\n"));

// pastas que estão direto dentro de "base" ("" = raiz)
const pastasEm = base => [...new Set(arquivos.filter(a => a.startsWith(base) && a.slice(base.length).includes("/"))
  .map(a => a.slice(base.length).split("/")[0]))].filter(p => !p.startsWith("."));

function listaDe(arquivo, nome) {
  const m = le(arquivo).match(new RegExp(`const ${nome} = (\\[[\\s\\S]*?\\n\\s*\\]);`));
  assert.ok(m, `Não achei a lista "${nome}" em ${arquivo}.`);
  return new Function(`return ${m[1]}`)().map(x => x.pasta);
}

for (const [base, lista] of [["", "ferramentas"], ["cheat-sheets/", "folhas"], ["juntos/", "atividades"]]) {
  const indice = `${base}index.html`;
  test(`pastas e lista "${lista}" de ${indice}`, () => {
    const pastas = pastasEm(base), registradas = listaDe(indice, lista), erros = [];
    for (const p of pastas) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p)) erros.push(`${base}${p}/: renomeie a pasta usando só minúsculas sem acento, números e hífen (ex.: soma-alvo).`);
      if (!arquivos.includes(`${base}${p}/index.html`)) erros.push(`${base}${p}/: falta o index.html.`);
      if (!registradas.includes(p)) erros.push(`${base}${p}/: não aparece no site. Acrescente { pasta: "${p}", ... } na lista "${lista}" de ${indice}.`);
    }
    registradas.forEach((p, i) => {
      if (!pastas.includes(p)) erros.push(`${indice}: a lista "${lista}" aponta para "${p}", mas a pasta ${base}${p}/ não existe. Crie a pasta ou tire a linha.`);
      if (registradas.indexOf(p) !== i) erros.push(`${indice}: "${p}" está repetida na lista "${lista}". Tire uma das linhas.`);
    });
    semErros(erros);
  });
}

test("favicon e viewport em todas as páginas", () => {
  const erros = [];
  for (const a of paginas) {
    const html = le(a).replace(/<!--[\s\S]*?-->/g, "");
    const cabeca = html.slice(0, html.search(/<\/head>/i));
    const sobe = "../".repeat(a.split("/").length - 1);
    for (const linha of [`<link rel="icon" href="${sobe}favicon.svg" type="image/svg+xml">`, `<link rel="apple-touch-icon" href="${sobe}apple-touch-icon.png">`])
      if (!cabeca.includes(linha)) erros.push(`${a}: acrescente no <head>, depois do <title>: ${linha}`);
    if (!/<meta name="viewport" content="[^"]*width=device-width/.test(cabeca))
      erros.push(`${a}: acrescente no <head>: <meta name="viewport" content="width=device-width, initial-scale=1">`);
  }
  semErros(erros);
});

test("bibliotecas de CDN com versão fixa", () => {
  const CDN = /^(cdn\.|cdnjs\.|unpkg\.com|esm\.sh|ga\.jspm\.io)/;
  const erros = [];
  for (const a of arquivos.filter(a => /\.(html|m?js)$/.test(a) && !a.endsWith(".test.mjs"))) {
    const texto = le(a);
    const urls = new Set([...texto.matchAll(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]+\/?[^\s"'`<>)]*/gi)].map(m => m[0]));
    const scripts = new Set([...texto.matchAll(/<script[^>]*\ssrc=["']([^"']+)/gi)].map(m => m[1]));
    for (const u of urls) {
      const { host, pathname } = new URL(u, "https://x.invalid");
      const biblioteca = scripts.has(u) || CDN.test(host) || /\.(m?js|css)$/.test(pathname);
      if (biblioteca && !/[@/]v?\d+\.\d+\.\d+(?=[/+-]|$)/.test(pathname))
        erros.push(`${a}: ${u} não tem versão fixa. Use a versão completa no endereço (ex.: vexflow@4.2.5).`);
    }
  }
  semErros(erros);
});
