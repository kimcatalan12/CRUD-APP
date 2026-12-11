import { Product, productList } from "./main";
import { renderFirstPage } from "./table";
import { categories, saveToStorage } from "./storage";
import { escapeHTML } from "./utils/escapeHTML";
import { renderToast } from "./toast";

const productModal = document.querySelector(".js-product-modal");
const productModalTitle = document.querySelector(".js-product-modal-title");
const productForm = document.querySelector(".js-product-form");
const qtyInput = document.querySelector(".js-qty-input");
const skuInput = document.querySelector(".js-sku-input");
const skuError = document.querySelector(".js-sku-error");

// "" = adding a new product, an id = editing that product
let productIdToEdit = "";

// true when ANOTHER product has this SKU (case-insensitive, the edited product is skipped)
function isSkuTaken(sku) {
  let isTaken = false;

  productList.forEach((product) => {
    if (product.id !== productIdToEdit && product.sku.toLowerCase() === sku.toLowerCase()) {
      isTaken = true;
    }
  });

  return isTaken;
}

function renderSkuError(message) {
  skuError.innerHTML = message;
  skuInput.setAttribute("aria-invalid", message !== "");

  if (message === "") {
    skuError.classList.add("hidden");
  } else {
    skuError.classList.remove("hidden");
  }
}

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

document.querySelector(".js-cancel-button").addEventListener("click", () => {
  productModal.close();
});

document.querySelector(".js-add-button").addEventListener("click", () => {
  productIdToEdit = "";
  productModalTitle.innerHTML = "Add Item";
  productForm.reset();
  renderSkuError("");
  qtyInput.min = "1";
  productModal.showModal();
});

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
  // editing can keep 0 (a sold-out product)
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
    // stops method="dialog" from closing the modal, so the error stays visible
    event.preventDefault();
    renderSkuError(`Another product already has SKU "${escapeHTML(sku)}".`);
    skuInput.focus();
    return;
  }

  const savedProduct = new Product({
    id: productIdToEdit || String(Date.now()),
    name: document.querySelector(".js-name-input").value.trim(),
    sku,
    category: document.querySelector(".js-category-input").value,
    price: document.querySelector(".js-price-input").value,
    qty: Number(qtyInput.value),
    updatedAt: Date.now(),
  });

  if (productIdToEdit) {
    productList.forEach((product, index) => {
      if (product.id === productIdToEdit) {
        productList[index] = savedProduct;
      }
    });
  } else {
    productList.push(savedProduct);
  }

  saveToStorage(productList);
  renderFirstPage();

  // read before productIdToEdit is cleared below
  const savedWord = productIdToEdit ? "updated" : "added";
  renderToast(`"${savedProduct.name}" ${savedWord}.`);

  productForm.reset();
  productIdToEdit = "";
});
