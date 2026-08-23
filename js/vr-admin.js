/* =========================================================================
   VerticalRope - Panel de administración (DEMO)
   -------------------------------------------------------------------------
   IMPORTANTE: Este es un sistema de demostración pensado para presentar
   la idea al dueño de la empresa. Los productos que agregues/edites/elimines
   se guardan en el navegador (localStorage), NO en un servidor.
   Eso significa:
     - Solo tú ves los cambios, en este mismo navegador.
     - Si el sitio se ve en otro computador/celular, no aparecerán.
     - No es un sistema seguro contra ataques reales.
   Para producción real se necesita un backend (ver notas de vr-admin.js).
   ========================================================================= */

const VR_ADMIN_AUTH_KEY = "vrAdminAuthed";
const VR_ADMIN_STORE_KEY = "vrAdminProductOverrides"; // productos nuevos o editados
const VR_ADMIN_DELETED_KEY = "vrAdminDeletedIds";      // ids de productos base ocultos

/* Credenciales de demo. Cámbialas aquí si quieres otro usuario/clave. */
const VR_ADMIN_CREDENTIALS = {
  usuario: "admin",
  clave: "vertical2026"
};

const VR_ADMIN_CATEGORIES = [
  "Trabajo en alturas",
  "Protección personal",
  "Seguridad industrial",
  "Accesorios"
];

/* ---------- Autenticación (demo, no segura para producción) ---------- */

function vrAdminIsLoggedIn() {
  return sessionStorage.getItem(VR_ADMIN_AUTH_KEY) === "true";
}

function vrAdminLogin(usuario, clave) {
  if (usuario === VR_ADMIN_CREDENTIALS.usuario && clave === VR_ADMIN_CREDENTIALS.clave) {
    sessionStorage.setItem(VR_ADMIN_AUTH_KEY, "true");
    return true;
  }
  return false;
}

function vrAdminLogout() {
  sessionStorage.removeItem(VR_ADMIN_AUTH_KEY);
}

/* Protege una página: si no hay sesión, redirige al login */
function vrAdminRequireLogin() {
  if (!vrAdminIsLoggedIn()) {
    window.location.href = "admin-login.html";
  }
}

/* ---------- Almacenamiento de productos (overrides + eliminados) ---------- */

function vrAdminGetOverrides() {
  try {
    return JSON.parse(localStorage.getItem(VR_ADMIN_STORE_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

function vrAdminSaveOverrides(obj) {
  localStorage.setItem(VR_ADMIN_STORE_KEY, JSON.stringify(obj));
}

function vrAdminGetDeleted() {
  try {
    return JSON.parse(localStorage.getItem(VR_ADMIN_DELETED_KEY) || "[]");
  } catch (e) {
    return [];
  }
}

function vrAdminSaveDeleted(arr) {
  localStorage.setItem(VR_ADMIN_DELETED_KEY, JSON.stringify(arr));
}

function vrAdminSlug(text) {
  return text
    .toString()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "producto";
}

function vrAdminUniqueId(name) {
  const base = vrAdminSlug(name);
  const merged = vrAdminGetMergedProducts();
  let id = base;
  let n = 2;
  while (merged[id]) {
    id = base + "-" + n;
    n++;
  }
  return id;
}

/* Combina el catálogo base (definido en products.js) con los cambios del admin */
function vrAdminGetMergedProducts() {
  const base = (typeof VerticalRopeProducts !== "undefined") ? VerticalRopeProducts : {};
  const overrides = vrAdminGetOverrides();
  const deleted = vrAdminGetDeleted();
  const merged = Object.assign({}, base, overrides);
  deleted.forEach(id => delete merged[id]);
  return merged;
}

/* Aplica los cambios del admin directamente sobre el objeto global
   VerticalRopeProducts (que usan shop.html / shop-detail.html / cart.html)
   para que todo el resto del sitio funcione sin modificaciones. */
function vrAdminApplyOverridesToGlobal() {
  if (typeof VerticalRopeProducts === "undefined") return;
  const overrides = vrAdminGetOverrides();
  const deleted = vrAdminGetDeleted();
  Object.keys(overrides).forEach(id => {
    VerticalRopeProducts[id] = overrides[id];
  });
  deleted.forEach(id => {
    delete VerticalRopeProducts[id];
  });
}

/* ---------- Operaciones CRUD ---------- */

function vrAdminAddProduct(data) {
  const id = vrAdminUniqueId(data.name);
  const product = {
    id,
    name: data.name,
    price: Number(data.price) || 0,
    category: data.category,
    image: data.image,
    description: data.description,
    extra: data.extra || "",
    stock: Number(data.stock) || 0
  };
  const overrides = vrAdminGetOverrides();
  overrides[id] = product;
  vrAdminSaveOverrides(overrides);
  return product;
}

function vrAdminUpdateProduct(id, data) {
  const product = {
    id,
    name: data.name,
    price: Number(data.price) || 0,
    category: data.category,
    image: data.image,
    description: data.description,
    extra: data.extra || "",
    stock: Number(data.stock) || 0
  };
  const overrides = vrAdminGetOverrides();
  overrides[id] = product;
  vrAdminSaveOverrides(overrides);
  return product;
}

function vrAdminDeleteProduct(id) {
  const overrides = vrAdminGetOverrides();
  if (overrides[id]) {
    delete overrides[id];
    vrAdminSaveOverrides(overrides);
  }
  // Si el producto es de la base original, márcalo como eliminado
  const base = (typeof VerticalRopeProducts !== "undefined") ? VerticalRopeProducts : {};
  const deleted = vrAdminGetDeleted();
  if (base[id] && !deleted.includes(id)) {
    deleted.push(id);
    vrAdminSaveDeleted(deleted);
  }
}

function vrAdminIsCustom(id) {
  const overrides = vrAdminGetOverrides();
  return !!overrides[id];
}

/* Aplica los cambios de inmediato al cargar cualquier página que incluya
   este script (siempre que se cargue DESPUÉS de products.js) */
vrAdminApplyOverridesToGlobal();

/* ---------- Render dinámico de tarjetas nuevas en shop.html ---------- */

function vrAdminMoney(n) {
  return "$" + Number(n).toLocaleString("es-CO");
}

function vrAdminBuildCard(product) {
  const col = document.createElement("div");
  col.className = "col-md-6 col-lg-6 col-xl-4";
  col.innerHTML = `
    <div class="rounded position-relative fruite-item" data-product="${product.id}">
      <div class="fruite-img">
        <img alt="${product.name}" class="img-fluid w-100 rounded-top" src="${product.image}"/>
      </div>
      <div class="text-white bg-secondary px-3 py-1 rounded position-absolute" style="top: 10px; left: 10px;">${product.category}</div>
      <div class="p-4 border border-secondary border-top-0 rounded-bottom">
        <h4>${product.name}</h4>
        <p class="product-description">${product.description}</p>
        <a href="shop-detail.html?product=${encodeURIComponent(product.id)}" class="ver-mas">Ver más..</a>
        <div class="d-flex justify-content-between flex-lg-wrap">
          <a class="btn border border-secondary rounded-pill px-3 text-primary" href="#" data-add-id="${product.id}"><i class="fa fa-shopping-bag me-2 text-primary"></i> Agregar al carrito</a>
        </div>
      </div>
    </div>`;
  const addBtn = col.querySelector("[data-add-id]");
  addBtn.addEventListener("click", (e) => {
    e.preventDefault();
    vrAdd(product.id);
  });
  const img = col.querySelector(".fruite-img");
  img.style.cursor = "pointer";
  img.addEventListener("click", () => {
    window.location.href = "shop-detail.html?product=" + encodeURIComponent(product.id);
  });
  return col;
}

/* Inserta en la grilla de shop.html los productos agregados desde el admin
   que todavía no tengan tarjeta estática en el HTML, y oculta los eliminados. */
function vrAdminRenderShopGrid() {
  const grid = document.querySelector(".col-lg-9 .row.g-4");
  if (!grid) return;

  // Ocultar tarjetas de productos eliminados
  const deleted = vrAdminGetDeleted();
  deleted.forEach(id => {
    grid.querySelectorAll(`[data-product="${id}"]`).forEach(card => {
      const col = card.closest(".col-md-6, .col-lg-6, .col-xl-4, [class*='col-']");
      (col || card).remove();
    });
  });

  // Actualizar tarjetas existentes que fueron editadas desde el admin
  const overrides = vrAdminGetOverrides();
  Object.values(overrides).forEach(product => {
    const existingCards = grid.querySelectorAll(`[data-product="${product.id}"]`);
    if (existingCards.length > 0) {
      existingCards.forEach(card => {
        const h4 = card.querySelector("h4");
        const desc = card.querySelector(".product-description");
        const img = card.querySelector(".fruite-img img");
        const badge = card.querySelector(".bg-secondary");
        if (h4) h4.textContent = product.name;
        if (desc) desc.textContent = product.description;
        if (img) img.src = product.image;
        if (badge) badge.textContent = product.category;
      });
    } else {
      // Producto nuevo: crear tarjeta y agregarla al final de la grilla
      grid.appendChild(vrAdminBuildCard(product));
    }
  });
}

document.addEventListener("DOMContentLoaded", vrAdminRenderShopGrid);
