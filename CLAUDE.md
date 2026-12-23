# apps1

Coleção de mini ferramentas/páginas HTML, publicadas pelo GitHub Pages em https://votacon.github.io/apps1/ (branch `main`, raiz).

## Regras
- `node --test` confere as pastas e as listas do site, o favicon, o `viewport`, a versão das bibliotecas de CDN e as contas do Soroban; cada erro diz como corrigir. O GitHub roda a cada push, mas só avisa: não segura a publicação.
- Sem etapa de build: HTML, CSS e JS puros, de preferência num arquivo só.
- Pensar primeiro no celular: botões grandes, funcionar com tela de ~400px.
- Nada de segredos (chaves de API, senhas) no código: o repositório é público.
- Repositório pessoal: push direto na `main`.
- **Push logo depois de cada commit**, sem esperar pedido. Aqui o CI é só a publicação do GitHub Pages e a checagem do `node --test`, que são rápidas. Esta exceção à regra geral de "push só quando eu pedir" vale **só neste projeto**.
