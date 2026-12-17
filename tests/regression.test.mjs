import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
const js = fs.readFileSync(path.join(rootDir, "app.js"), "utf8");

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

function bootApp({ initialCartRaw = null, reducedMotion = false } = {}) {
  const store = {};
  if (initialCartRaw !== null) {
    store.forno_e_gota_cart_v1 = initialCartRaw;
  }

  const dom = new JSDOM(html, {
    url: "https://example.github.io/forno-e-gota/index.html",
    runScripts: "outside-only",
    beforeParse(win) {
      win.matchMedia = () => ({
        matches: reducedMotion,
        addListener() {},
        removeListener() {}
      });
      win.requestAnimationFrame = (cb) => setTimeout(cb, 0);
      Object.defineProperty(win, "localStorage", {
        value: {
          getItem: (key) => (key in store ? store[key] : null),
          setItem: (key, val) => {
            store[key] = String(val);
          },
          removeItem: (key) => {
            delete store[key];
          }
        }
      });
    }
  });

  dom.window.eval(js);
  return { dom, win: dom.window, doc: dom.window.document, api: dom.window.FornoEGota, store };
}

test("loadCart recusa array, JSON invalido, IDs desconhecidos e quantidades nao inteiras", () => {
  const arrayBoot = bootApp({ initialCartRaw: "[]" });
  assert.deepEqual(plain(arrayBoot.api.getCart()), {});
  assert.equal(Array.isArray(arrayBoot.api.getCart()), false);
  arrayBoot.api.addToCart("gotas-cacau-70");
  assert.deepEqual(plain(arrayBoot.api.getCart()), { "gotas-cacau-70": 1 });

  const invalidJsonBoot = bootApp({ initialCartRaw: "{quebrado" });
  assert.deepEqual(plain(invalidJsonBoot.api.getCart()), {});

  const dirtyBoot = bootApp({
    initialCartRaw: JSON.stringify({
      "gotas-cacau-70": "2",
      "id-inexistente": 3,
      "caramelo-nozes": -1,
      "duplo-cacau-belga": 1.5,
      "matcha-chocolate-branco": 2
    })
  });
  assert.deepEqual(plain(dirtyBoot.api.getCart()), { "matcha-chocolate-branco": 2 });
});

test("getCartTotals calcula quantidade total e valor em BRL corretamente", () => {
  const { api } = bootApp();
  assert.deepEqual(plain(api.getCartTotals()), { count: 0, total: 0 });

  api.addToCart("gotas-cacau-70"); // 14.90
  api.addToCart("gotas-cacau-70"); // 14.90
  api.addToCart("duplo-cacau-belga"); // 18.50

  const totals = api.getCartTotals();
  assert.equal(totals.count, 3);
  assert.ok(Math.abs(totals.total - 48.3) < 1e-6);
});

test("updateQuantity remove item quando chega a 0", () => {
  const { api, doc } = bootApp();
  api.addToCart("classico-da-casa");
  assert.deepEqual(plain(api.getCart()), { "classico-da-casa": 1 });

  api.updateQuantity("classico-da-casa", 1);
  assert.deepEqual(plain(api.getCart()), { "classico-da-casa": 2 });

  api.updateQuantity("classico-da-casa", -2);
  assert.deepEqual(plain(api.getCart()), {});
  assert.equal(doc.getElementById("cartCountBadge").textContent.trim(), "0");
});

test("filtro por categoria renderiza quantidades esperadas e cards sem is-visible inicial", () => {
  const { doc } = bootApp();
  assert.equal(doc.querySelectorAll(".product-card").length, 6);

  doc.querySelector('[data-category="recheados"]').click();
  const recheados = doc.querySelectorAll(".product-card");
  assert.equal(recheados.length, 1);
  assert.equal(recheados[0].classList.contains("is-visible"), false);

  doc.querySelector('[data-category="classicos"]').click();
  assert.equal(doc.querySelectorAll(".product-card").length, 2);

  doc.querySelector('[data-category="especiais"]').click();
  assert.equal(doc.querySelectorAll(".product-card").length, 2);

  doc.querySelector('[data-category="caixas"]').click();
  assert.equal(doc.querySelectorAll(".product-card").length, 1);

  doc.querySelector('[data-category="todos"]').click();
  assert.equal(doc.querySelectorAll(".product-card").length, 6);
});

test("sacola prende foco com Tab/Shift+Tab e anima saida antes de aplicar hidden", async () => {
  const { win, doc, api } = bootApp();
  api.addToCart("gotas-cacau-70");

  doc.getElementById("openCartBtn").click();
  const drawer = doc.getElementById("cartDrawer");
  assert.equal(drawer.hidden, false);
  assert.equal(doc.activeElement.id, "closeCartBtn");

  // Shift+Tab no primeiro elemento focavel deve ir para o ultimo
  const shiftTab = new win.KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true });
  doc.dispatchEvent(shiftTab);
  assert.equal(doc.activeElement.id, "clearCartBtn");

  // Tab no ultimo elemento focavel deve voltar para o primeiro
  const forwardTab = new win.KeyboardEvent("keydown", { key: "Tab", shiftKey: false, bubbles: true });
  doc.dispatchEvent(forwardTab);
  assert.equal(doc.activeElement.id, "closeCartBtn");

  // Fechar aciona is-closing antes de hidden
  doc.getElementById("closeCartBtn").click();
  assert.equal(drawer.classList.contains("is-closing"), true);
  assert.equal(drawer.hidden, false);

  await new Promise((r) => setTimeout(r, 250));
  assert.equal(drawer.hidden, true);
  assert.equal(drawer.classList.contains("is-closing"), false);
});

test("fallback de imagem aplica SVG ilustrado quando img falha", () => {
  const { win, doc, api } = bootApp();
  const img = doc.querySelector(".product-media img");
  img.dispatchEvent(new win.Event("error"));
  assert.equal(img.dataset.fallbackApplied, "1");
  assert.equal(img.src, api.FALLBACK_COOKIE_IMAGE);
});

test("finalizacao simulada, nova simulacao, Escape e esvaziar sacola funcionam", async () => {
  const { win, doc, api } = bootApp({ reducedMotion: true });
  api.addToCart("gotas-cacau-70");
  doc.getElementById("openCartBtn").click();

  // Esvaziar sacola
  doc.getElementById("clearCartBtn").click();
  assert.deepEqual(plain(api.getCart()), {});
  assert.ok(doc.querySelector(".cart-empty"));

  // Escape fecha sacola
  doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(doc.getElementById("cartDrawer").hidden, true);

  // Finalizacao simulada e nova simulacao
  api.addToCart("duplo-cacau-belga");
  doc.getElementById("openCartBtn").click();
  doc.getElementById("checkoutBtn").click();
  const receipt = doc.querySelector(".sim-receipt");
  assert.ok(receipt);
  assert.ok(receipt.textContent.includes("FG-"));

  doc.getElementById("newSimulationBtn").click();
  assert.deepEqual(plain(api.getCart()), {});
  assert.equal(doc.getElementById("cartDrawer").hidden, true);
});
