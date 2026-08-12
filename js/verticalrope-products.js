
const verticalRopeProducts = [
  {
    id: "arnes",
    name: "Arnés de seguridad",
    category: "Trabajo en alturas",
    description: "Arnés para trabajos en altura diseñado para ofrecer sujeción, comodidad y seguridad durante las labores industriales.",
    images: ["img/fruite-item-5.jpg","img/fruite-item-1.jpg","img/fruite-item-2.jpg"],
    stock: 10,
    isNew: true,
    rating: 5,
    reviews: 8,
    specs: {
      "Uso": "Trabajo en alturas",
      "Material": "Material de alta resistencia",
      "Estado": "Disponible",
      "Fabricante": "Por definir"
    }
  },
  {
    id: "eslinga",
    name: "Eslinga de seguridad",
    category: "Trabajo en alturas",
    description: "Eslinga para conexión y protección durante trabajos en alturas, pensada para diferentes aplicaciones industriales.",
    images: ["img/fruite-item-2.jpg","img/fruite-item-3.jpg"],
    stock: 15,
    isNew: true,
    rating: 5,
    reviews: 6,
    specs: {
      "Uso": "Trabajo en alturas",
      "Material": "Alta resistencia",
      "Estado": "Disponible",
      "Fabricante": "Por definir"
    }
  },
  {
    id: "casco",
    name: "Casco de seguridad",
    category: "Protección personal",
    description: "Casco de seguridad industrial para protección de la cabeza durante diferentes actividades laborales.",
    images: ["img/fruite-item-4.jpg","img/fruite-item-5.jpg"],
    stock: 20,
    isNew: false,
    rating: 5,
    reviews: 12,
    specs: {
      "Uso": "Protección personal",
      "Protección": "Cabeza",
      "Estado": "Disponible",
      "Fabricante": "Por definir"
    }
  },
  {
    id: "guantes",
    name: "Guantes de protección",
    category: "Protección personal",
    description: "Guantes de protección para reducir riesgos durante actividades industriales y manipulación de herramientas.",
    images: ["img/fruite-item-3.jpg","img/fruite-item-4.jpg"],
    stock: 25,
    isNew: false,
    rating: 4,
    reviews: 9,
    specs: {
      "Uso": "Protección personal",
      "Protección": "Manos",
      "Estado": "Disponible",
      "Fabricante": "Por definir"
    }
  }
];

function vrGetProduct(id) {
  return verticalRopeProducts.find(p => p.id === id);
}

function vrGetCart() {
  return JSON.parse(localStorage.getItem("verticalRopeCart") || "[]");
}

function vrSaveCart(cart) {
  localStorage.setItem("verticalRopeCart", JSON.stringify(cart));
}

function vrAddToCart(id, quantity=1) {
  const product = vrGetProduct(id);
  if (!product) return;
  const cart = vrGetCart();
  const found = cart.find(i => i.id === id);
  if (found) found.quantity += quantity;
  else cart.push({id, name: product.name, image: product.images[0], quantity});
  vrSaveCart(cart);
  vrUpdateCartCount();
}

function vrUpdateCartCount() {
  const count = vrGetCart().reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll(".vr-cart-count").forEach(el => el.textContent = count);
}

function vrStars(rating) {
  return "★".repeat(rating) + "☆".repeat(5-rating);
}

function vrOpenWhatsApp(productName) {
  const msg = `Hola, estoy interesado en el producto "${productName}". ¿Podrían darme información sobre disponibilidad y características?`;
  window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
}

document.addEventListener("DOMContentLoaded", vrUpdateCartCount);
