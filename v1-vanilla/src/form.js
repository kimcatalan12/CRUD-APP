import { Product, productList } from "./main";
import { renderProductsTable } from "./table";
import { categories, saveToStorage } from "./storage";

export function renderCategoryOptions() {
  let optionsHTML = "";

  categories.forEach((category) => {
    optionsHTML += `<option>${category}</option>`;
  });

  document.querySelector(".js-category-filter").innerHTML += optionsHTML;
  document.querySelector(".js-category-input").innerHTML += optionsHTML;
}

function renderSuccessMessage() {
  const successToast = document.querySelector(".js-success-toast");

  successToast.classList.remove("hidden");

  setTimeout(() => {
    successToast.classList.add("hidden");
  }, 3000);
}

const productForm = document.querySelector(".js-product-form");

productForm.addEventListener("submit", (event) => {
  if (!event.submitter.classList.contains("js-save-button")) {
    return;
  }

  const newProduct = new Product({
    id: String(Date.now()),
    name: document.querySelector(".js-name-input").value.trim(),
    sku: document.querySelector(".js-sku-input").value.trim(),
    category: document.querySelector(".js-category-input").value,
    price: document.querySelector(".js-price-input").value,
    qty: Number(document.querySelector(".js-qty-input").value),
  });

  productList.push(newProduct);
  saveToStorage(productList);
  renderProductsTable(productList);
  productForm.reset();
  renderSuccessMessage();
});
