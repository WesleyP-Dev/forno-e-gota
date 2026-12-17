const STORAGE_KEY = "forno_e_gota_cart_v1";

const PRODUCTS = [
  {
    id: "gotas-cacau-70",
    name: "Gotas de Cacau 70%",
    category: "classicos",
    categoryLabel: "Clássicos",
    weight: "95g",
    price: 14.9,
    badge: "Mais pedido",
    description:
      "Massa amanteigada de baunilha com gotas intensas de chocolate 70% e toque de flor de sal.",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Chocolate_Chip_Cookies_%28Unsplash%29.jpg/960px-Chocolate_Chip_Cookies_%28Unsplash%29.jpg",
    alt: "Cookies com gotas de chocolate empilhados"
  },
  {
    id: "caramelo-nozes",
    name: "Caramelo & Nozes Tostadas",
    category: "especiais",
    categoryLabel: "Especiais",
    weight: "100g",
    price: 16.9,
    badge: "Fornada do dia",
    description:
      "Borda dourada crocante e centro macio com caramelo artesanal e pedaços de nozes.",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Chocolate_chip_cookies.jpg/960px-Chocolate_chip_cookies.jpg",
    alt: "Cookies dourados recém-assados sobre grade"
  },
  {
    id: "duplo-cacau-belga",
    name: "Duplo Cacau Belga",
    category: "recheados",
    categoryLabel: "Recheados",
    weight: "110g",
    price: 18.5,
    badge: "Recheio cremoso",
    description:
      "Massa escura de cacau com centro cremoso de ganache meio amarga e cobertura de chocolate.",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Chocolate_chip_cookies_dipped_in_chocolate.jpg/960px-Chocolate_chip_cookies_dipped_in_chocolate.jpg",
    alt: "Cookies mergulhados em chocolate meio amargo"
  },
  {
    id: "matcha-chocolate-branco",
    name: "Matcha & Chocolate Branco",
    category: "especiais",
    categoryLabel: "Especiais",
    weight: "95g",
    price: 17.9,
    badge: "Edição limitada",
    description:
      "Equilíbrio delicado entre chá verde matcha e pedaços doces de chocolate branco caramelizado.",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Matcha_cookies.jpg/960px-Matcha_cookies.jpg",
    alt: "Cookies verdes de matcha sobre prato"
  },
  {
    id: "classico-da-casa",
    name: "Clássico da Casa",
    category: "classicos",
    categoryLabel: "Clássicos",
    weight: "90g",
    price: 13.5,
    badge: "Receita afetiva",
    description:
      "Receita tradicional assada no ponto certo: aroma de manteiga tostada e chocolate ao leite.",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Chocolate_chip_cookie.jpg/960px-Chocolate_chip_cookie.jpg",
    alt: "Cookie clássico dourado com gotas de chocolate"
  },
  {
    id: "caixa-degustacao",
    name: "Caixa Degustação (4 un.)",
    category: "caixas",
    categoryLabel: "Caixas",
    weight: "380g",
    price: 58.0,
    badge: "Para presentear",
    description:
      "Seleção com quatro sabores da vitrine embalados em caixa artesanal de demonstração.",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Chocolate_Chip_Cookies_%28Unsplash%29.jpg/960px-Chocolate_Chip_Cookies_%28Unsplash%29.jpg",
    alt: "Seleção de quatro cookies artesanais para presente"
  }
];

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let activeCategory = "todos";
let cart = loadCart();
let isSimulatedCheckout = false;
let toastTimer = null;

const productGrid = document.getElementById("productGrid");
const filterChips = document.querySelectorAll(".filter-chip");
const cartCountBadge = document.getElementById("cartCountBadge");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartDrawer = document.getElementById("cartDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const cartBody = document.getElementById("cartBody");
const cartFooter = document.getElementById("cartFooter");
const cartTotalValue = document.getElementById("cartTotalValue");
const checkoutBtn = document.getElementById("checkoutBtn");
const clearCartBtn = document.getElementById("clearCartBtn");
const toastEl = document.getElementById("toast");

function formatBRL(value) {
  return brlFormatter.format(value);
}

const FALLBACK_COOKIE_IMAGE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="Ilustração de cookie artesanal">` +
      `<rect width="400" height="300" fill="#F1E7D8"/>` +
      `<circle cx="200" cy="150" r="88" fill="#C88A4B" stroke="#3B2318" stroke-width="6"/>` +
      `<circle cx="168" cy="126" r="11" fill="#3B2318"/>` +
      `<circle cx="222" cy="118" r="9" fill="#3B2318"/>` +
      `<circle cx="238" cy="166" r="12" fill="#3B2318"/>` +
      `<circle cx="176" cy="182" r="10" fill="#3B2318"/>` +
      `<circle cx="204" cy="150" r="8" fill="#2A1810"/>` +
      `<text x="200" y="272" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#3B2318">Forno &amp; Gota</text>` +
    `</svg>`
  );

function sanitizeCart(rawCart) {
  if (!rawCart || typeof rawCart !== "object" || Array.isArray(rawCart)) {
    return {};
  }
  const validIds = new Set(PRODUCTS.map((item) => item.id));
  const clean = {};
  for (const [id, qty] of Object.entries(rawCart)) {
    if (validIds.has(id) && Number.isInteger(qty) && qty > 0) {
      clean[id] = qty;
    }
  }
  return clean;
}

function loadCart() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return sanitizeCart(JSON.parse(raw));
  } catch {
    return {};
  }
}

function saveCart() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

function getCartEntries() {
  return Object.entries(cart)
    .map(([id, qty]) => {
      const product = PRODUCTS.find((item) => item.id === id);
      if (!product || !Number.isInteger(qty) || qty <= 0) return null;
      return { product, qty };
    })
    .filter(Boolean);
}

function getCartTotals() {
  const entries = getCartEntries();
  return entries.reduce(
    (acc, { product, qty }) => {
      acc.count += qty;
      acc.total += product.price * qty;
      return acc;
    },
    { count: 0, total: 0 }
  );
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

function bumpBadge() {
  if (prefersReducedMotion) return;
  cartCountBadge.classList.remove("is-bumped");
  void cartCountBadge.offsetWidth;
  cartCountBadge.classList.add("is-bumped");
  setTimeout(() => cartCountBadge.classList.remove("is-bumped"), 260);
}

function addToCart(productId) {
  const product = PRODUCTS.find((item) => item.id === productId);
  if (!product) return;
  isSimulatedCheckout = false;
  cart[productId] = (cart[productId] || 0) + 1;
  saveCart();
  updateCartUI();
  bumpBadge();
  showToast(`${product.name} adicionado à sacola.`);
}

function updateQuantity(productId, delta) {
  const next = (cart[productId] || 0) + delta;
  if (next <= 0) {
    delete cart[productId];
  } else {
    cart[productId] = next;
  }
  saveCart();
  updateCartUI();
}

function removeFromCart(productId) {
  delete cart[productId];
  saveCart();
  updateCartUI();
}

function clearCart() {
  cart = {};
  isSimulatedCheckout = false;
  saveCart();
  updateCartUI();
}

function renderCatalog() {
  const items =
    activeCategory === "todos"
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === activeCategory);

  productGrid.innerHTML = items
    .map(
      (product, index) => `
      <article class="product-card reveal-on-scroll" style="--stagger: ${index * 55}ms" data-product-id="${product.id}">
        <div class="product-media">
          <img
            src="${product.image}"
            alt="${product.alt}"
            loading="lazy"
            decoding="async"
            width="960"
            height="720"
          />
          <span class="product-badge">${product.badge}</span>
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span>${product.categoryLabel}</span>
            <span>${product.weight}</span>
          </div>
          <h3 class="product-title">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-footer">
            <span class="product-price">${formatBRL(product.price)}</span>
            <button type="button" class="add-btn" data-add-id="${product.id}">
              Adicionar
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  setupScrollReveal(productGrid);
}

function updateCartUI() {
  const entries = getCartEntries();
  const { count, total } = getCartTotals();

  cartCountBadge.textContent = String(count);
  cartTotalValue.textContent = formatBRL(total);

  if (isSimulatedCheckout) {
    cartFooter.hidden = true;
    const orderCode = `FG-${String(1000 + ((count * 317 + Math.round(total)) % 8999))}`;
    cartBody.innerHTML = `
      <div class="sim-receipt" role="status">
        <p class="eyebrow">Simulação concluída</p>
        <h3>Pedido fictício ${orderCode}</h3>
        <p>
          Esta é apenas uma demonstração visual da vitrine <strong>Forno &amp; Gota</strong>.
          Nenhum dado foi coletado e nenhuma cobrança foi realizada.
        </p>
        <p><strong>Resumo simulado (${count} ${count === 1 ? "item" : "itens"}):</strong> ${formatBRL(total)}</p>
        <button type="button" class="btn btn-primary btn-block" id="newSimulationBtn">
          Fazer nova simulação
        </button>
      </div>
    `;
    const newSimBtn = document.getElementById("newSimulationBtn");
    if (newSimBtn) {
      newSimBtn.addEventListener("click", () => {
        clearCart();
        closeCart();
      });
    }
    return;
  }

  if (entries.length === 0) {
    cartFooter.hidden = true;
    cartBody.innerHTML = `
      <div class="cart-empty">
        <strong>Sua sacola está vazia</strong>
        <p>Escolha alguns cookies no catálogo para testar as quantidades e o total em BRL.</p>
      </div>
    `;
    return;
  }

  cartFooter.hidden = false;
  cartBody.innerHTML = entries
    .map(
      ({ product, qty }) => `
      <div class="cart-item" data-cart-item="${product.id}">
        <img src="${product.image}" alt="${product.alt}" width="64" height="64" />
        <div class="cart-item-info">
          <div class="cart-item-top">
            <strong>${product.name}</strong>
            <span>${formatBRL(product.price * qty)}</span>
          </div>
          <div class="cart-item-controls">
            <div class="qty-group" role="group" aria-label="Quantidade de ${product.name}">
              <button type="button" class="qty-btn" data-qty-delta="-1" data-id="${product.id}" aria-label="Diminuir quantidade">−</button>
              <span class="qty-value">${qty}</span>
              <button type="button" class="qty-btn" data-qty-delta="1" data-id="${product.id}" aria-label="Aumentar quantidade">+</button>
            </div>
            <button type="button" class="remove-btn" data-remove-id="${product.id}">Remover</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

let closeCartTimer = null;

function getFocusableInDrawer() {
  return [...cartDrawer.querySelectorAll("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])")].filter(
    (el) => !el.closest("[hidden]")
  );
}

function openCart() {
  if (closeCartTimer) {
    clearTimeout(closeCartTimer);
    closeCartTimer = null;
  }
  cartDrawer.classList.remove("is-closing");
  drawerBackdrop.classList.remove("is-closing");
  cartDrawer.hidden = false;
  drawerBackdrop.hidden = false;
  openCartBtn.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  closeCartBtn.focus();
}

function finishCloseCart() {
  cartDrawer.classList.remove("is-closing");
  drawerBackdrop.classList.remove("is-closing");
  cartDrawer.hidden = true;
  drawerBackdrop.hidden = true;
  openCartBtn.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
  openCartBtn.focus();
  closeCartTimer = null;
}

function closeCart() {
  if (cartDrawer.hidden || cartDrawer.classList.contains("is-closing")) return;
  if (prefersReducedMotion) {
    finishCloseCart();
    return;
  }
  cartDrawer.classList.add("is-closing");
  drawerBackdrop.classList.add("is-closing");
  closeCartTimer = setTimeout(finishCloseCart, 220);
}

let revealObserver = null;

function setupScrollReveal(root = document) {
  const targets = root.querySelectorAll(".reveal-on-scroll:not(.is-visible)");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach((el) => {
      if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(() => el.classList.add("is-visible"));
      } else {
        el.classList.add("is-visible");
      }
    });
    return;
  }

  if (revealObserver) {
    revealObserver.disconnect();
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          window.requestAnimationFrame(() => entry.target.classList.add("is-visible"));
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  // Re-register all pending sections after replacing the observer.
  document.querySelectorAll(".reveal-on-scroll:not(.is-visible)")
    .forEach((el) => revealObserver.observe(el));
}

filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    activeCategory = chip.dataset.category || "todos";
    filterChips.forEach((btn) => {
      const isCurrent = btn === chip;
      btn.classList.toggle("is-active", isCurrent);
      btn.setAttribute("aria-pressed", String(isCurrent));
    });
    renderCatalog();
  });
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-id]");
  if (!button) return;
  addToCart(button.dataset.addId);
});

cartBody.addEventListener("click", (event) => {
  const qtyBtn = event.target.closest("[data-qty-delta]");
  if (qtyBtn) {
    updateQuantity(qtyBtn.dataset.id, Number(qtyBtn.dataset.qtyDelta));
    return;
  }
  const removeBtn = event.target.closest("[data-remove-id]");
  if (removeBtn) {
    removeFromCart(removeBtn.dataset.removeId);
  }
});

openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);

checkoutBtn.addEventListener("click", () => {
  if (getCartEntries().length === 0) return;
  isSimulatedCheckout = true;
  updateCartUI();
});

clearCartBtn.addEventListener("click", clearCart);

document.addEventListener(
  "error",
  (event) => {
    const target = event.target;
    if (target && target.tagName === "IMG" && target.dataset.fallbackApplied !== "1") {
      target.dataset.fallbackApplied = "1";
      target.src = FALLBACK_COOKIE_IMAGE;
    }
  },
  true
);

document.addEventListener("keydown", (event) => {
  if (cartDrawer.hidden) return;
  if (event.key === "Escape") {
    closeCart();
    return;
  }
  if (event.key === "Tab") {
    const focusables = getFocusableInDrawer();
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

renderCatalog();
updateCartUI();
setupScrollReveal();

window.FornoEGota = {
  PRODUCTS,
  FALLBACK_COOKIE_IMAGE,
  sanitizeCart,
  loadCart,
  getCartTotals,
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  getCart: () => ({ ...cart })
};
