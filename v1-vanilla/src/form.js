import { Product, productList } from "./main";
import { renderFirstPage } from "./table";
import { categories, saveToStorage } from "./storage";

const productModal = document.querySelector(".js-product-modal");
const productModalTitle = document.querySelector(".js-product-modal-title");
const productForm = document.querySelector(".js-product-form");
const qtyInput = document.querySelector(".js-qty-input");

// "" = adding a new product, an id = editing that product
let productIdToEdit = "";

export function renderCategoryOptions() {
  let optionsHTML = "";

  categories.forEach((category) => {
    optionsHTML += `<option>${category}</option>`;
  });

  document.querySelector(".js-category-filter").innerHTML += optionsHTML;
  document.querySelector(".js-category-input").innerHTML += optionsHTML;
}

// export = stock.js shows the same "Product saved!" message
export function renderSuccessMessage() {
  const successToast = document.querySelector(".js-success-toast");

  successToast.classList.remove("hidden");

  setTimeout(() => {
    successToast.classList.add("hidden");
  }, 3000);
}

// ? close() is the opposite of showModal(): it closes the <dialog>
document.querySelector(".js-cancel-button").addEventListener("click", () => {
  productModal.close();
});

// ? showModal() is built into <dialog>, daisyUI only styles it
document.querySelector(".js-add-button").addEventListener("click", () => {
  productIdToEdit = "";
  productModalTitle.innerHTML = "Add Item";
  productForm.reset();
  // a new product must have at least 1 in stock
  qtyInput.min = "1";
  productModal.showModal();
});

// called by the edit buttons in the table
export function openEditForm(productId) {
  let matchingProduct;

  productList.forEach((product) => {
    if (product.id === productId) {
      matchingProduct = product;
    }
  });

  if (!matchingProduct) {
    return;
  }

  productIdToEdit = productId;
  productModalTitle.innerHTML = "Edit Item";

  document.querySelector(".js-name-input").value = matchingProduct.name;
  document.querySelector(".js-sku-input").value = matchingProduct.sku;
  document.querySelector(".js-category-input").value = matchingProduct.category;
  document.querySelector(".js-price-input").value = matchingProduct.price;
  qtyInput.value = matchingProduct.qty;
  // editing can keep 0 (a product that sold out), only negative numbers are blocked
  qtyInput.min = "0";

  productModal.showModal();
}

productForm.addEventListener("submit", (event) => {
  if (!event.submitter.classList.contains("js-save-button")) {
    return;
  }

  const savedProduct = new Product({
    // editing keeps the old id, adding makes a new one
    id: productIdToEdit || String(Date.now()),
    name: document.querySelector(".js-name-input").value.trim(),
    sku: document.querySelector(".js-sku-input").value.trim(),
    category: document.querySelector(".js-category-input").value,
    price: document.querySelector(".js-price-input").value,
    qty: Number(qtyInput.value),
    // adding AND editing both count as a change, so it moves to the top
    updatedAt: Date.now(),
  });

  if (productIdToEdit) {
    // replace the old product in the same spot in productList
    // (where it shows in the table comes from updatedAt / the sort, not from this spot)
    productList.forEach((product, index) => {
      if (product.id === productIdToEdit) {
        productList[index] = savedProduct;
      }
    });
  } else {
    productList.push(savedProduct);
  }

  saveToStorage(productList);
  // page 1, so the saved product is seen at the top
  renderFirstPage();
  productForm.reset();
  productIdToEdit = "";
  renderSuccessMessage();
});
