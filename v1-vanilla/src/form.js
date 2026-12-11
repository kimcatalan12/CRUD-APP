import { Product, productList } from "./main";
import { renderFirstPage } from "./table";
import { categories, saveToStorage } from "./storage";
import { escapeHTML } from "./utils/escapeHTML";

const productModal = document.querySelector(".js-product-modal");
const productModalTitle = document.querySelector(".js-product-modal-title");
const productForm = document.querySelector(".js-product-form");
const qtyInput = document.querySelector(".js-qty-input");
const skuInput = document.querySelector(".js-sku-input");
const skuError = document.querySelector(".js-sku-error");

// "" = adding a new product, an id = editing that product
let productIdToEdit = "";

// true when ANOTHER product already has this SKU
// small letters, so "kb-001" and "KB-001" count as the same
// the product being edited is skipped, so saving it with its own SKU is OK
function isSkuTaken(sku) {
  let isTaken = false;

  productList.forEach((product) => {
    if (product.id !== productIdToEdit && product.sku.toLowerCase() === sku.toLowerCase()) {
      isTaken = true;
    }
  });

  return isTaken;
}

// "" = hide the message, any other text = show it (same as renderStockError in stock.js)
function renderSkuError(message) {
  skuError.innerHTML = message;

  if (message === "") {
    skuError.classList.add("hidden");
  } else {
    skuError.classList.remove("hidden");
  }
}

// typing a new SKU hides the old message
skuInput.addEventListener("input", () => {
  renderSkuError("");
});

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
  renderSkuError("");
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
  skuInput.value = matchingProduct.sku;
  document.querySelector(".js-category-input").value = matchingProduct.category;
  document.querySelector(".js-price-input").value = matchingProduct.price;
  qtyInput.value = matchingProduct.qty;
  // editing can keep 0 (a product that sold out), only negative numbers are blocked
  qtyInput.min = "0";
  renderSkuError("");

  productModal.showModal();
}

productForm.addEventListener("submit", (event) => {
  if (!event.submitter.classList.contains("js-save-button")) {
    return;
  }

  const sku = skuInput.value.trim();

  if (isSkuTaken(sku)) {
    // preventDefault() stops method="dialog" from closing the modal, so the message can be read
    event.preventDefault();
    renderSkuError(`Another product already has SKU "${escapeHTML(sku)}".`);
    skuInput.focus();
    return;
  }

  const savedProduct = new Product({
    // editing keeps the old id, adding makes a new one
    id: productIdToEdit || String(Date.now()),
    name: document.querySelector(".js-name-input").value.trim(),
    sku,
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
