# apps1

Coleção de mini ferramentas/páginas HTML, publicadas pelo GitHub Pages em https://votacon.github.io/apps1/ (branch `main`, raiz).

## Regras
- Cada ferramenta mora na sua pasta: `nome-da-ferramenta/index.html`. Nome da pasta em minúsculas, com hífen.
- Ao criar uma ferramenta, registrá-la na lista `ferramentas` do `index.html` da raiz.
- Sem etapa de build: HTML, CSS e JS puros, de preferência num arquivo só. Bibliotecas só por CDN com versão fixa.
- Favicon do site: no `<head>`, logo após o `<title>`, `<link rel="icon" href="../favicon.svg" type="image/svg+xml">` e `<link rel="apple-touch-icon" href="../apple-touch-icon.png">` (arquivos na raiz).
- Pensar primeiro no celular: `viewport` configurado, botões grandes, funcionar com tela de ~400px.
- Nada de segredos (chaves de API, senhas) no código: o repositório é público.
- Repositório pessoal: push direto na `main`.
- **Push logo depois de cada commit**, sem esperar pedido. Aqui o CI é só a publicação do GitHub Pages, que é rápida. Esta exceção à regra geral de "push só quando eu pedir" vale **só neste projeto**.
