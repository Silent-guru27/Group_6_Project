/*
 * common.js
 * Code shared by every page: loading the menu, reading and saving the cart
 * and the orders in localStorage, checking the order form, and the header.
 */

// Names of the entries we keep in the browser's localStorage.
const CART_KEY = "cafeteriaCart";
const ORDERS_KEY = "cafeteriaOrders";

// Where the menu data lives.
const MENU_URL = "data/menu.json";

/* ---------- Menu data ---------- */

// Loads the menu from the JSON file. Returns a promise with the list of items.
function loadMenu() {
  return fetch(MENU_URL).then(function (response) {
    if (!response.ok) {
      throw new Error("The menu could not be loaded.");
    }
    return response.json();
  });
}

// Shows a price the way we write it everywhere, for example "KSh 120".
function formatPrice(amount) {
  return "KSh " + amount;
}

/* ---------- Cart (saved in localStorage) ---------- */

// Reads a list from localStorage. Returns an empty list if nothing is saved.
function readList(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

// The cart is a list like [{ id: 5, qty: 2 }, { id: 16, qty: 1 }].
function getCart() {
  return readList(CART_KEY);
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

// Adds one of an item to the cart, or increases its quantity if already there.
function addToCart(id) {
  const cart = getCart();
  const line = cart.find(function (entry) {
    return entry.id === id;
  });
  if (line) {
    line.qty = line.qty + 1;
  } else {
    cart.push({ id: id, qty: 1 });
  }
  saveCart(cart);
}

// Sets the quantity of an item. A quantity of 0 or less removes the item.
function setQuantity(id, qty) {
  let cart = getCart();
  if (qty <= 0) {
    cart = cart.filter(function (entry) {
      return entry.id !== id;
    });
  } else {
    cart.forEach(function (entry) {
      if (entry.id === id) {
        entry.qty = qty;
      }
    });
  }
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

// How many of one item are in the cart.
function quantityInCart(id) {
  const line = getCart().find(function (entry) {
    return entry.id === id;
  });
  return line ? line.qty : 0;
}

// Total number of items in the cart (2 chapatis + 1 tea = 3).
function cartItemCount(cart) {
  return cart.reduce(function (sum, entry) {
    return sum + entry.qty;
  }, 0);
}

// Joins the cart with the menu so each line has a name, picture, price and line total.
function cartLines(cart, menu) {
  const lines = [];
  cart.forEach(function (entry) {
    const item = menu.find(function (menuItem) {
      return menuItem.id === entry.id;
    });
    if (item) {
      lines.push({
        id: item.id,
        name: item.name,
        image: item.image,
        price: item.price,
        qty: entry.qty,
        lineTotal: item.price * entry.qty
      });
    }
  });
  return lines;
}

// The total price of everything in the cart.
function cartTotal(cart, menu) {
  return cartLines(cart, menu).reduce(function (sum, line) {
    return sum + line.lineTotal;
  }, 0);
}

/* ---------- Orders (saved in localStorage) ---------- */

function getOrders() {
  return readList(ORDERS_KEY);
}

function saveOrder(order) {
  const orders = getOrders();
  orders.push(order);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function clearOrders() {
  localStorage.removeItem(ORDERS_KEY);
}

/* ---------- Form checks ---------- */
// Each check returns an error message, or an empty string when the value is fine.

function validateName(name) {
  const value = name.trim();
  if (value === "") {
    return "Please enter your name.";
  }
  if (value.length < 2) {
    return "Your name must have at least 2 letters.";
  }
  if (!/^[A-Za-z][A-Za-z .'-]*$/.test(value)) {
    return "Your name can only contain letters and spaces.";
  }
  return "";
}

function validatePhone(phone) {
  // Spaces and dashes are allowed while typing, so remove them first.
  const value = phone.replace(/[\s-]/g, "");
  if (value === "") {
    return "Please enter your phone number.";
  }
  // Kenyan mobile numbers: 07XXXXXXXX, 01XXXXXXXX, +2547XXXXXXXX or +2541XXXXXXXX.
  if (!/^(\+254|0)[17]\d{8}$/.test(value)) {
    return "Enter a valid phone number, for example 0712345678.";
  }
  return "";
}

/* ---------- Header ---------- */

// Shows the number of items in the cart next to the Cart link.
function updateCartCount() {
  const badge = document.getElementById("cart-count");
  if (badge) {
    badge.textContent = cartItemCount(getCart());
  }
}

document.addEventListener("DOMContentLoaded", function () {
  updateCartCount();

  // On phones the links are hidden until the button is pressed.
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }
});
