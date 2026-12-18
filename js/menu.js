/*
 * menu.js
 * Menu page: loads the menu, shows it as cards, and lets the customer
 * search, filter by category and add items to the cart.
 */

let menuItems = [];          // everything from menu.json
let activeCategory = "All";  // the category button that is selected
let searchText = "";         // what is typed in the search box

document.addEventListener("DOMContentLoaded", function () {
  const searchBox = document.getElementById("search");

  searchBox.addEventListener("input", function () {
    searchText = searchBox.value.trim().toLowerCase();
    showMenu();
  });

  loadMenu()
    .then(function (menu) {
      menuItems = menu;
      showCategoryButtons();
      showMenu();
    })
    .catch(function (error) {
      document.getElementById("menu-status").textContent = error.message;
    });
});

// Builds one button per category found in the data, plus "All".
function showCategoryButtons() {
  const holder = document.getElementById("categories");
  const categories = ["All"];

  menuItems.forEach(function (item) {
    if (!categories.includes(item.category)) {
      categories.push(item.category);
    }
  });

  holder.textContent = "";
  categories.forEach(function (category) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = category;
    button.setAttribute("aria-pressed", category === activeCategory ? "true" : "false");

    button.addEventListener("click", function () {
      activeCategory = category;
      showCategoryButtons();
      showMenu();
    });

    holder.appendChild(button);
  });
}

// Shows the items that match the selected category and the search text.
function showMenu() {
  const grid = document.getElementById("menu-grid");
  const status = document.getElementById("menu-status");

  const matches = menuItems.filter(function (item) {
    const inCategory = activeCategory === "All" || item.category === activeCategory;
    const inSearch =
      item.name.toLowerCase().includes(searchText) ||
      item.description.toLowerCase().includes(searchText);
    return inCategory && inSearch;
  });

  grid.textContent = "";
  matches.forEach(function (item) {
    grid.appendChild(buildCard(item));
  });

  if (matches.length === 0) {
    status.textContent = "No items match your search.";
  } else {
    status.textContent = "Showing " + matches.length + " of " + menuItems.length + " items";
  }
}

// Builds the card for one menu item using DOM methods.
function buildCard(item) {
  const card = document.createElement("article");
  card.className = "card";

  const category = document.createElement("p");
  category.className = "card-category";
  category.textContent = item.category;

  const picture = document.createElement("img");
  picture.className = "card-picture";
  picture.src = item.image;
  picture.alt = item.name;

  const name = document.createElement("h2");
  name.className = "card-name";
  name.textContent = item.name;

  const description = document.createElement("p");
  description.className = "card-description";
  description.textContent = item.description;

  const footer = document.createElement("div");
  footer.className = "card-footer";

  const price = document.createElement("span");
  price.className = "price";
  price.textContent = formatPrice(item.price);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "button";

  // Small note under the button that says how many are already in the cart.
  const inCart = document.createElement("p");
  inCart.className = "card-in-cart";

  function showQuantity() {
    const qty = quantityInCart(item.id);
    inCart.textContent = qty > 0 ? qty + " in your cart" : "";
  }

  if (item.available) {
    button.textContent = "Add to cart";
    button.setAttribute("aria-label", "Add " + item.name + " to cart");
    button.addEventListener("click", function () {
      addToCart(item.id);
      showQuantity();
    });
  } else {
    button.textContent = "Sold out";
    button.disabled = true;
    card.classList.add("sold-out");
  }

  showQuantity();

  footer.appendChild(price);
  footer.appendChild(button);

  card.appendChild(category);
  card.appendChild(name);
  card.appendChild(description);
  card.appendChild(footer);
  card.appendChild(inCart);
  card.appendChild(picture);

  return card;
}
