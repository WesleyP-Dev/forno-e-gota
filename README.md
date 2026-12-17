# Forno & Gota — Vitrine Artesanal de Cookies (Demonstração)

Vitrine estática fictícia de confeitaria editorial, criada em HTML, CSS e JavaScript puro para visualização rápida em celular e computador e pronta para publicação no **GitHub Pages** na raiz do repositório (usando URLs relativas).

> **Aviso de demonstração:** A marca **Forno & Gota**, os sabores, pesos e preços em BRL são inteiramente fictícios. Não há coleta de dados pessoais, envio para servidor ou cobrança real.

## Destaques do projeto

- **Teoria das cores 60 / 30 / 10:** 60% creme (`#FAF5EE`, `#FFFDF9`), 30% marrom cacau (`#3B2318`, `#2A1810`) e 10% caramelo contrastante (`#B86318`).
- **Tipografia editorial:** `Fraunces` para títulos e `Plus Jakarta Sans` para leitura confortável, com fallbacks nativos.
- **Mobile-first e acessível:** layout responsivo pensado para telas a partir de 375px, com botões, filtros e controles de quantidade de no mínimo `44px`.
- **Animações sutis:** transições suaves de entrada, cartões e gaveta da sacola respeitando `@media (prefers-reduced-motion: reduce)`.
- **Sacola funcional:** filtro por categoria, adição/remoção de itens, ajuste de quantidades, cálculo automático em `BRL`, persistência em `localStorage` (`forno_e_gota_cart_v1`) e finalização claramente simulada.

## Estrutura de arquivos

- `index.html` — estrutura semântica da vitrine, catálogo, créditos e gaveta da sacola.
- `styles.css` — paleta 60/30/10, grid responsivo, estados de foco e animações.
- `app.js` — catálogo fictício, filtros, carrinho sanitizado com `localStorage`, fallback de imagem, trava de foco e recibo simulado.
- `package.json` — declara `jsdom` em `devDependencies` e o script `npm test`.
- `tests/regression.test.mjs` — testes de regressão (`node --test`) cobrindo `loadCart`, totais, `updateQuantity`, filtros, trava de foco/fechamento da sacola, finalização simulada e fallback de imagem.
- `ESTADO.md` — registro curto de andamento e decisões.

## Como rodar os testes de regressão

```bash
npm install
npm test
```

## Como rodar localmente

Na raiz do projeto, inicie qualquer servidor estático simples:

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000/` no navegador.

## Publicação no GitHub Pages (raiz)

Todos os caminhos (`./styles.css`, `./app.js`, `./index.html`) são relativos. Para publicar após revisar, basta enviar os arquivos para o repositório e ativar **Settings → Pages → Deploy from a branch** apontando para a pasta raiz (`/`).

## Créditos das fotografias

Todas as imagens são carregadas com direitos de publicação abertos via Wikimedia Commons:

1. **Gotas de Cacau 70% / Hero / Caixa:** Erol Ahmed (Unsplash via Wikimedia Commons) — [CC0](https://commons.wikimedia.org/wiki/File:Chocolate_Chip_Cookies_(Unsplash).jpg)
2. **Clássico da Casa:** Renee Comet — [Domínio Público](https://commons.wikimedia.org/wiki/File:Chocolate_chip_cookie.jpg)
3. **Caramelo & Nozes Tostadas:** Rdsmith4 — [CC BY-SA 2.5](https://commons.wikimedia.org/wiki/File:Chocolate_chip_cookies.jpg)
4. **Duplo Cacau Belga:** Rooth N — [CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Chocolate_chip_cookies_dipped_in_chocolate.jpg)
5. **Matcha & Chocolate Branco:** jam343 — [CC BY 2.0](https://commons.wikimedia.org/wiki/File:Matcha_cookies.jpg)
