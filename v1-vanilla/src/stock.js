import { productList } from "./main";
import { renderFirstPage } from "./table";
import { saveToStorage } from "./storage";
import { renderToast } from "./toast";
import { escapeHTML } from "./utils/escapeHTML";

const stockModal = document.querySelector(".js-stock-modal");
const stockForm = document.querySelector(".js-stock-form");
const stockAmountInput = document.querySelector(".js-stock-amount-input");
const stockError = document.querySelector(".js-stock-error");

// the product the stock modal is changing
// it's the SAME object that is inside productList, so changing its qty changes the list too
let productToStock;

// called by the stock buttons in the table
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

// "" = hide the message, any other text = show it
function renderStockError(message) {
  stockError.innerHTML = message;

  if (message === "") {
    stockError.classList.add("hidden");
  } else {
    stockError.classList.remove("hidden");
  }
}

document.querySelector(".js-stock-cancel-button").addEventListener("click", () => {
  stockModal.close();
});

// runs for Stock in AND Stock out (both are submit buttons of this form)
stockForm.addEventListener("submit", (event) => {
  // event.submitter = the button that was clicked, data-stock-type says which one
  const stockType = event.submitter.dataset.stockType;
  const amount = Number(stockAmountInput.value);

  // qty can't go below 0: you can't sell 5 when you only have 3
  if (stockType === "out" && amount > productToStock.qty) {
    // preventDefault() stops method="dialog" from closing the modal, so the message can be read
    event.preventDefault();
    renderStockError(`Only ${productToStock.qty} in stock, you can't take out ${amount}.`);
    return;
  }

  if (stockType === "in") {
    productToStock.qty += amount;
  } else {
    productToStock.qty -= amount;
  }

  // stock in / out counts as a change too, so it moves to the top
  productToStock.updatedAt = Date.now();

  // same as add / edit: update → save → re-render (page 1, so it's seen at the top)
  saveToStorage(productList);
  renderFirstPage();

  // ex: Stock in: +20 Wireless Mouse (now 50).
  const sign = stockType === "in" ? "+" : "−";
  const stockWord = stockType === "in" ? "Stock in" : "Stock out";
  renderToast(`${stockWord}: ${sign}${amount} ${productToStock.name} (now ${productToStock.qty}).`);
});
