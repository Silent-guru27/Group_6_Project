/*
 * home.js
 * Home page: shows the popular items from the menu.
 */

document.addEventListener("DOMContentLoaded", function () {
  const list = document.getElementById("popular-list");

  loadMenu()
    .then(function (menu) {
      const popular = menu.filter(function (item) {
        return item.popular && item.available;
      });

      list.textContent = "";
      popular.forEach(function (item) {
        const row = document.createElement("li");
        row.className = "popular-item";

        const name = document.createElement("span");
        name.className = "popular-name";
        name.textContent = item.name;

        const price = document.createElement("span");
        price.className = "price";
        price.textContent = formatPrice(item.price);

        row.appendChild(name);
        row.appendChild(price);
        list.appendChild(row);
      });
    })
    .catch(function (error) {
      list.textContent = error.message;
    });
});
