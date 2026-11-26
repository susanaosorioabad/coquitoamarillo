
(() => {
  "use strict";

  const DEFAULT_PASS = "coquito2026";
  const KEYS = { prices: "ca_prices", cart: "ca_cart", pass: "ca_pass", admin: "ca_admin" };
  //clave admin es coquito2026

  const PRODUCTS = [
    { id: "cafe",      nombre: "Café de origen",      presentacion: "500 g",       precio: 38000, img: "cafe.png",      desc: "Café tostado de origen colombiano." },
    { id: "arequipe",  nombre: "Arequipe artesanal",  presentacion: "250 g",       precio: 14500, img: "arequipe.png",  desc: "Cremoso, hecho en pequeños lotes." },
    { id: "coquitos",  nombre: "Coquitos",            presentacion: "12 unidades", precio: 18000, img: "coquitos.png",  desc: "El dulce de coco de la casa." },
    { id: "bocadillo", nombre: "Bocadillo veleño",    presentacion: "24 unidades", precio: 16000, img: "bocadillo.png", desc: "Guayaba tradicional de Vélez." },
    { id: "chocolate", nombre: "Chocolate de mesa",   presentacion: "500 g",       precio: 12500, img: "chocolate.png", desc: "Para el desayuno y las tardes de lluvia." },
    { id: "panela",    nombre: "Panela pulverizada",  presentacion: "1 kg",        precio: 9800,  img: "panela.png",    desc: "Endulzante natural, lista para usar." }
  ];

  const $ = (s, el = document) => el.querySelector(s);
  const fmt = n => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* nada */ } }
  };

  let prices = store.get(KEYS.prices, {});          
  let cart = store.get(KEYS.cart, {});              
  let isAdmin = store.get(KEYS.admin, false) === true;
  const picker = {};                                

  const priceOf = p => Number.isFinite(prices[p.id]) ? prices[p.id] : p.precio;
  const byId = id => PRODUCTS.find(p => p.id === id);

  let toastTimer;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

//selección productos
  function renderProducts() {
    $("#productGrid").innerHTML = PRODUCTS.map(p => `
      <article class="card" data-id="${p.id}">
        <div class="card-img"><img src="assets/img/${p.img}" alt="${esc(p.nombre)} ${esc(p.presentacion)}" loading="lazy"></div>
        <div class="card-body">
          <h3>${esc(p.nombre)}</h3>
          <p class="presentacion">${esc(p.presentacion)} · ${esc(p.desc)}</p>
          <p class="price" data-price>${fmt(priceOf(p))}</p>
          <div class="add-row">
            <div class="qty" role="group" aria-label="Cantidad">
              <button type="button" data-pick="-1" aria-label="Menos">−</button>
              <span data-pickqty>${picker[p.id] || 1}</span>
              <button type="button" data-pick="1" aria-label="Más">+</button>
            </div>
            <button type="button" class="btn" data-add>Agregar</button>
          </div>
          <div class="admin-edit">
            <label for="pr-${p.id}" style="display:contents">Precio</label>
            <input id="pr-${p.id}" type="number" min="0" step="100" inputmode="numeric" value="${priceOf(p)}">
            <button type="button" class="btn" data-save>Guardar</button>
          </div>
        </div>
      </article>`).join("");
  }

  $("#productGrid").addEventListener("click", e => {
    const card = e.target.closest(".card"); if (!card) return;
    const id = card.dataset.id;
    if (e.target.dataset.pick) {
      picker[id] = Math.min(99, Math.max(1, (picker[id] || 1) + Number(e.target.dataset.pick)));
      $("[data-pickqty]", card).textContent = picker[id];
    } else if (e.target.matches("[data-add]")) {
      cart[id] = Math.min(99, (cart[id] || 0) + (picker[id] || 1));
      saveCart(); toast(`${byId(id).nombre} agregado al carrito`);
      const c = $("#cartCount"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
    } else if (e.target.matches("[data-save]")) {
      const input = $("input", card), v = Number(input.value);
      if (!Number.isFinite(v) || v < 0 || input.value === "") { toast("Escribe un precio válido"); return; }
      prices[id] = Math.round(v); store.set(KEYS.prices, prices);
      $("[data-price]", card).textContent = fmt(prices[id]);
      renderCart(); toast(`Precio actualizado: ${fmt(prices[id])}`);
    }
  });


  const cartTotal = () => Object.entries(cart).reduce((s, [id, q]) => s + (byId(id) ? priceOf(byId(id)) * q : 0), 0);
  const cartCount = () => Object.values(cart).reduce((s, q) => s + q, 0);
  function saveCart() { store.set(KEYS.cart, cart); renderCart(); }

  function renderCart() {
    const ids = Object.keys(cart).filter(id => byId(id) && cart[id] > 0);
    $("#cartList").innerHTML = ids.length ? ids.map(id => {
      const p = byId(id), q = cart[id];
      return `<li class="cart-item" data-id="${id}">
        <img src="assets/img/${p.img}" alt="">
        <div><h4>${esc(p.nombre)}</h4><small>${esc(p.presentacion)} · ${fmt(priceOf(p))} c/u</small>
          <div class="qty"><button type="button" data-q="-1" aria-label="Quitar una unidad">−</button><span>${q}</span><button type="button" data-q="1" aria-label="Agregar una unidad">+</button></div></div>
        <div class="sub"><strong>${fmt(priceOf(p) * q)}</strong><button type="button" class="rm" data-rm>Quitar</button></div>
      </li>`;
    }).join("") : `<li class="cart-empty">Tu carrito está vacío. Agrega algo rico del catálogo.</li>`;
    $("#cartTotal").textContent = fmt(cartTotal());
    $("#cartCount").textContent = cartCount();
    $("#btnCheckout").disabled = !ids.length;
  }

  $("#cartList").addEventListener("click", e => {
    const li = e.target.closest(".cart-item"); if (!li) return;
    const id = li.dataset.id;
    if (e.target.dataset.q) cart[id] = Math.min(99, (cart[id] || 0) + Number(e.target.dataset.q));
    if (e.target.matches("[data-rm]")) cart[id] = 0;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
  });
  $("#btnClear").addEventListener("click", () => { cart = {}; saveCart(); });

  const drawer = $("#drawer"), overlay = $("#overlay");
  function openCart() { drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); overlay.hidden = false; $("#closeCart").focus(); }
  function closeCart() { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); overlay.hidden = true; $("#openCart").focus(); }
  $("#openCart").addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("open")) closeCart(); });


  const checkout = $("#checkoutDialog"), form = $("#checkoutForm");
  document.querySelectorAll("dialog").forEach(d => d.addEventListener("click", e => {
    if (e.target === d || e.target.closest("[data-close]")) d.close();
  }));

  $("#btnCheckout").addEventListener("click", () => {
    closeCart(); $("#checkoutTotal").textContent = fmt(cartTotal()); checkout.showModal();
  });

  const rules = {
    nombre:    v => v.trim().length >= 3 ? "" : "Escribe tu nombre completo.",
    correo:    v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Escribe un correo válido, por ejemplo nombre@correo.com.",
    direccion: v => v.trim().length >= 5 ? "" : "Escribe la dirección completa de entrega.",
    ciudad:    v => v.trim().length >= 2 ? "" : "Escribe la ciudad de entrega."
  };
  function validate(input) {
    const msg = rules[input.name](input.value);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    $(".err", input.parentElement).textContent = msg;
    return !msg;
  }
  form.querySelectorAll("input").forEach(i => i.addEventListener("blur", () => validate(i)));

  form.addEventListener("submit", e => {
    e.preventDefault();
    const inputs = [...form.querySelectorAll("input")];
    const ok = inputs.map(validate).every(Boolean);
    if (!ok) { inputs.find(i => i.getAttribute("aria-invalid") === "true").focus(); return; }
    if (!Object.keys(cart).length) return;

    const d = Object.fromEntries(new FormData(form).entries());
    const items = Object.keys(cart).filter(id => byId(id)).map(id => {
      const p = byId(id); return { nombre: p.nombre, presentacion: p.presentacion, cantidad: cart[id], precio: priceOf(p), subtotal: priceOf(p) * cart[id] };
    });
    const order = { numero: "CA-" + Date.now().toString().slice(-6), fecha: new Date().toISOString(), cliente: d, items, total: cartTotal() };

    const orders = store.get("ca_orders", []); orders.push(order); store.set("ca_orders", orders);

    $("#doneBody").innerHTML = `
      <p>Gracias, <strong>${esc(d.nombre.trim())}</strong>. Tu pedido <strong>${order.numero}</strong> quedó registrado.</p>
      <ul>${items.map(i => `<li>${i.cantidad} × ${esc(i.nombre)} (${esc(i.presentacion)}): ${fmt(i.subtotal)}</li>`).join("")}</ul>
      <p><strong>Total: ${fmt(order.total)}</strong></p>
      <p>Entrega en ${esc(d.direccion.trim())}, ${esc(d.ciudad.trim())}. Enviaremos la confirmación a ${esc(d.correo.trim())}.</p>`;

    cart = {}; saveCart(); form.reset();
    inputs.forEach(i => i.removeAttribute("aria-invalid"));
    form.querySelectorAll(".err").forEach(s => (s.textContent = ""));
    checkout.close(); $("#doneDialog").showModal();
  });

//administrador - arreglar
  function applyAdmin() {
    document.body.classList.toggle("is-admin", isAdmin);
    $("#adminBar").hidden = !isAdmin;
    $("#btnAdmin").textContent = isAdmin ? "Modo administrador activo" : "Acceso administrador";
  }
  const adminDialog = $("#adminDialog");
  $("#btnAdmin").addEventListener("click", () => {
    if (isAdmin) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    $("#adminPass").value = ""; $("#adminErr").textContent = ""; adminDialog.showModal(); $("#adminPass").focus();
  });
  $("#adminForm").addEventListener("submit", e => {
    e.preventDefault();
    if ($("#adminPass").value === store.get(KEYS.pass, DEFAULT_PASS)) {
      isAdmin = true; store.set(KEYS.admin, true); applyAdmin(); adminDialog.close(); toast("Modo administrador activado");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else { $("#adminErr").textContent = "Clave incorrecta. Intenta de nuevo."; $("#adminPass").select(); }
  });
  $("#btnExitAdmin").addEventListener("click", () => { isAdmin = false; store.del(KEYS.admin); applyAdmin(); toast("Saliste del modo administrador"); });
  $("#btnResetPrices").addEventListener("click", () => {
    if (!confirm("¿Restablecer todos los precios a los valores originales?")) return;
    prices = {}; store.del(KEYS.prices); renderProducts(); renderCart(); toast("Precios restablecidos");
  });
  $("#btnChangePass").addEventListener("click", () => {
    const n = prompt("Nueva clave de administrador (mínimo 6 caracteres):");
    if (n === null) return;
    if (n.length < 6) { toast("La clave debe tener al menos 6 caracteres"); return; }
    store.set(KEYS.pass, n); toast("Clave actualizada");
  });


  $("#year").textContent = new Date().getFullYear();
  renderProducts(); renderCart(); applyAdmin();
})();
