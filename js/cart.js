/*
 * cart.js
 * Cart page: shows what is in the cart, lets the customer change quantities,
 * shows the total price, checks the order form and places the order.
 */

let menuItems = []; // everything from menu.json, needed for names and prices

document.addEventListener("DOMContentLoaded", function () {
  loadMenu()
    .then(function (menu) {
      menuItems = menu;
      showCart();
    })
    .catch(function (error) {
      document.getElementById("cart-empty").textContent = error.message;
      document.getElementById("cart-empty").hidden = false;
    });

  document.getElementById("clear-cart").addEventListener("click", function () {
    clearCart();
    showCart();
  });

  document.getElementById("order-form").addEventListener("submit", placeOrder);
});

// Draws the cart: one row per item, then the total.
function showCart() {
  const lines = cartLines(getCart(), menuItems);
  const list = document.getElementById("cart-list");
  const empty = document.getElementById("cart-empty");
  const content = document.getElementById("cart-content");

  // With nothing in the cart, show a message instead of the cart and the form.
  empty.hidden = lines.length > 0;
  content.hidden = lines.length === 0;

  list.textContent = "";
  lines.forEach(function (line) {
    list.appendChild(buildRow(line));
  });

  document.getElementById("cart-total").textContent = formatPrice(
    cartTotal(getCart(), menuItems)
  );
}

// Builds one row of the cart.
function buildRow(line) {
  const row = document.createElement("li");
  row.className = "cart-row";

  // The picture of the item. The alt text is empty because the name is next to it.
  const picture = document.createElement("img");
  picture.className = "cart-picture";
  picture.src = line.image;
  picture.alt = "";
  picture.width = 64;
  picture.height = 64;

  const info = document.createElement("div");
  info.className = "cart-info";

  const name = document.createElement("span");
  name.className = "cart-name";
  name.textContent = line.name;

  const each = document.createElement("span");
  each.className = "cart-each";
  each.textContent = formatPrice(line.price) + " each";

  info.appendChild(name);
  info.appendChild(each);

  // Quantity buttons: minus, the number, plus.
  const quantity = document.createElement("div");
  quantity.className = "quantity";

  const minus = document.createElement("button");
  minus.type = "button";
  minus.textContent = "-";
  minus.setAttribute("aria-label", "Remove one " + line.name);
  minus.addEventListener("click", function () {
    setQuantity(line.id, line.qty - 1);
    showCart();
  });

  const number = document.createElement("span");
  number.className = "quantity-number";
  number.textContent = line.qty;

  const plus = document.createElement("button");
  plus.type = "button";
  plus.textContent = "+";
  plus.setAttribute("aria-label", "Add one " + line.name);
  plus.addEventListener("click", function () {
    setQuantity(line.id, line.qty + 1);
    showCart();
  });

  quantity.appendChild(minus);
  quantity.appendChild(number);
  quantity.appendChild(plus);

  const lineTotal = document.createElement("span");
  lineTotal.className = "price cart-line-total";
  lineTotal.textContent = formatPrice(line.lineTotal);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "link-button";
  remove.textContent = "Remove";
  remove.setAttribute("aria-label", "Remove " + line.name + " from cart");
  remove.addEventListener("click", function () {
    setQuantity(line.id, 0);
    showCart();
  });

  row.appendChild(picture);
  row.appendChild(info);
  row.appendChild(quantity);
  row.appendChild(lineTotal);
  row.appendChild(remove);

  return row;
}

// Shows (or clears) the error message under one field of the form.
function showFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(inputId + "-error");
  error.textContent = message;
  input.classList.toggle("invalid", message !== "");
  input.setAttribute("aria-invalid", message !== "" ? "true" : "false");
}

// Runs when the form is submitted. The order is only accepted when the
// name and the phone number pass the checks in common.js.
function placeOrder(event) {
  event.preventDefault();

  const nameInput = document.getElementById("customer-name");
  const phoneInput = document.getElementById("customer-phone");

  const nameError = validateName(nameInput.value);
  const phoneError = validatePhone(phoneInput.value);

  showFieldError("customer-name", nameError);
  showFieldError("customer-phone", phoneError);

  if (nameError !== "") {
    nameInput.focus();
    return;
  }
  if (phoneError !== "") {
    phoneInput.focus();
    return;
  }

  const cart = getCart();
  const lines = cartLines(cart, menuItems);
  if (lines.length === 0) {
    return;
  }

  // The order keeps a copy of the names and prices at the time of ordering.
  const order = {
    reference: "CAF-" + String(Date.now()).slice(-6),
    name: nameInput.value.trim(),
    phone: phoneInput.value.replace(/[\s-]/g, ""),
    items: lines,
    total: cartTotal(cart, menuItems),
    placedAt: new Date().toISOString()
  };

  saveOrder(order);
  clearCart();
  showConfirmation(order);
}

// Replaces the cart with a thank-you message after a successful order.
function showConfirmation(order) {
  document.getElementById("cart-content").hidden = true;
  document.getElementById("cart-empty").hidden = true;

  document.getElementById("confirm-name").textContent = order.name;
  document.getElementById("confirm-reference").textContent = order.reference;
  document.getElementById("confirm-total").textContent = formatPrice(order.total);
  document.getElementById("confirm-phone").textContent = order.phone;

  const confirmation = document.getElementById("order-confirmation");
  confirmation.hidden = false;
  confirmation.focus();
}
