import { productList } from "./main";
import { renderFirstPage } from "./table";
import { saveToStorage } from "./storage";
import { renderToast } from "./toast";
import { escapeHTML } from "./utils/escapeHTML";

const stockModal = document.querySelector(".js-stock-modal");
const stockForm = document.querySelector(".js-stock-form");
const stockAmountInput = document.querySelector(".js-stock-amount-input");
const stockError = document.querySelector(".js-stock-error");

// the same object as in productList, so changing its qty changes the list
let productToStock;

export function openStockModal(productId) {
  let matchingProduct;

  productList.forEach((product) => {
    if (product.id === productId) {
      matchingProduct = product;
    }
  });

  if (!matchingProduct) {
    return;
  }

  productToStock = matchingProduct;

  document.querySelector(".js-stock-name").innerHTML = escapeHTML(matchingProduct.name);
  document.querySelector(".js-stock-current-qty").innerHTML = matchingProduct.qty;

  stockForm.reset();
  renderStockError("");
  stockModal.showModal();
}

function renderStockError(message) {
  stockError.innerHTML = message;
  stockAmountInput.setAttribute("aria-invalid", message !== "");

  if (message === "") {
    stockError.classList.add("hidden");
  } else {
    stockError.classList.remove("hidden");
  }
}

document.querySelector(".js-stock-cancel-button").addEventListener("click", () => {
  stockModal.close();
});

stockForm.addEventListener("submit", (event) => {
  const stockType = event.submitter.dataset.stockType;
  const amount = Number(stockAmountInput.value);

  if (stockType === "out" && amount > productToStock.qty) {
    // stops method="dialog" from closing the modal, so the error stays visible
    event.preventDefault();
    renderStockError(`Only ${productToStock.qty} in stock, you can't take out ${amount}.`);
    return;
  }

  if (stockType === "in") {
    productToStock.qty += amount;
  } else {
    productToStock.qty -= amount;
  }

  productToStock.updatedAt = Date.now();

  saveToStorage(productList);
  renderFirstPage();

  const sign = stockType === "in" ? "+" : "−";
  const stockWord = stockType === "in" ? "Stock in" : "Stock out";
  renderToast(`${stockWord}: ${sign}${amount} ${productToStock.name} (now ${productToStock.qty}).`);
});
