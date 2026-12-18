/*
 * orders.js
 * My Orders page: shows the orders saved in this browser, newest first.
 */

document.addEventListener("DOMContentLoaded", function () {
  showOrders();

  document.getElementById("clear-orders").addEventListener("click", function () {
    clearOrders();
    showOrders();
  });
});

function showOrders() {
  // Copy the list and reverse it so the newest order comes first.
  const orders = getOrders().slice().reverse();
  const list = document.getElementById("orders-list");
  const empty = document.getElementById("orders-empty");
  const clearButton = document.getElementById("clear-orders");

  empty.hidden = orders.length > 0;
  clearButton.hidden = orders.length === 0;

  list.textContent = "";
  orders.forEach(function (order) {
    list.appendChild(buildOrder(order));
  });
}

// Builds the box for one order.
function buildOrder(order) {
  const box = document.createElement("article");
  box.className = "order";

  const header = document.createElement("div");
  header.className = "order-header";

  const reference = document.createElement("h2");
  reference.className = "order-reference";
  reference.textContent = "Order " + order.reference;

  const date = document.createElement("span");
  date.className = "order-date";
  date.textContent = new Date(order.placedAt).toLocaleString();

  header.appendChild(reference);
  header.appendChild(date);

  const customer = document.createElement("p");
  customer.className = "order-customer";
  customer.textContent = order.name + " - " + order.phone;

  const items = document.createElement("ul");
  items.className = "order-items";
  order.items.forEach(function (line) {
    const row = document.createElement("li");

    const name = document.createElement("span");
    name.textContent = line.qty + " x " + line.name;

    const price = document.createElement("span");
    price.textContent = formatPrice(line.lineTotal);

    row.appendChild(name);
    row.appendChild(price);
    items.appendChild(row);
  });

  const total = document.createElement("p");
  total.className = "order-total";

  const totalLabel = document.createElement("span");
  totalLabel.textContent = "Total";

  const totalPrice = document.createElement("span");
  totalPrice.className = "price";
  totalPrice.textContent = formatPrice(order.total);

  total.appendChild(totalLabel);
  total.appendChild(totalPrice);

  box.appendChild(header);
  box.appendChild(customer);
  box.appendChild(items);
  box.appendChild(total);

  return box;
}
