import { renderIcons } from "./icons";
import { productList } from "./main";
import { saveToStorage } from "./storage";
import { openEditForm } from "./form";

// button modal part
const deleteModal = document.querySelector(".js-delete-modal");

// remembers which product the delete modal is asking about
let productIdToDelete = "";

// the modal's Delete button: only here does the product really get removed
document.querySelector(".js-confirm-delete-button").addEventListener("click", () => {
  deleteProduct(productIdToDelete);
});

function deleteProduct(productId) {
  let matchingIndex = -1;

  productList.forEach((product, index) => {
    if (product.id === productId) {
      matchingIndex = index;
    }
  });

  if (matchingIndex === -1) {
    return;
  }

  productList.splice(matchingIndex, 1);
  saveToStorage(productList);
  renderFilteredTable();
}

// search + category + low-stock filter part
const searchInput = document.querySelector(".js-search-input");
const categoryFilter = document.querySelector(".js-category-filter");
const lowStockFilter = document.querySelector(".js-low-stock-filter");
const rowsSelect = document.querySelector(".js-rows-select");

// a product with this qty or less counts as low stock
const lowStockLimit = 5;

// "input" runs on every letter typed or deleted (and when the x clears the box)
searchInput.addEventListener("input", () => {
  renderFilteredTable();
});

// "change" runs when a different option is picked in the dropdown
categoryFilter.addEventListener("change", () => {
  renderFilteredTable();
});

// a checkbox also fires "change" when it's switched on or off
lowStockFilter.addEventListener("change", () => {
  renderFilteredTable();
});

// Reset button: empty the search, go back to "All categories", switch off low stock
document.querySelector(".js-reset-button").addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "";
  lowStockFilter.checked = false;
  renderFilteredTable();
});

// shows only the products that match the search text AND the picked category AND low stock (if on)
export function renderFilteredTable() {
  const searchText = searchInput.value.trim().toLowerCase();
  // "" = "All categories"
  const pickedCategory = categoryFilter.value;
  // .checked = true when the toggle is on
  const showLowStockOnly = lowStockFilter.checked;

  const filteredProducts = productList.filter((product) => {
    const name = product.name.toLowerCase();
    const sku = product.sku.toLowerCase();

    const matchesSearch = name.includes(searchText) || sku.includes(searchText);
    const matchesCategory = pickedCategory === "" || product.category === pickedCategory;
    const matchesLowStock = !showLowStockOnly || product.qty <= lowStockLimit;

    return matchesSearch && matchesCategory && matchesLowStock;
  });

  sortProducts(filteredProducts);

  // only show the first 5 / 10 / 20 products
  // slice() copies part of the array: from index 0 up to (not including) rowsPerPage
  const rowsPerPage = Number(rowsSelect.value);
  const pageProducts = filteredProducts.slice(0, rowsPerPage);

  renderProductsTable(pageProducts);
}

// rows per page part
rowsSelect.addEventListener("change", () => {
  renderFilteredTable();
});

// sort part
// "" = not sorted yet, otherwise "name", "sku", "price" or "qty"
let sortBy = "";
// "asc" = A → Z / small → big, "desc" = Z → A / big → small
let sortDirection = "asc";

document.querySelectorAll(".js-sort-button").forEach((button) => {
  button.addEventListener("click", () => {
    const clickedSortBy = button.dataset.sortBy;

    // same header again: flip the direction, a new header: always start ascending
    if (clickedSortBy === sortBy && sortDirection === "asc") {
      sortDirection = "desc";
    } else {
      sortDirection = "asc";
    }

    sortBy = clickedSortBy;
    renderSortIcon(button);
    renderFilteredTable();
  });
});

// puts the arrow only on the clicked header, removes it from the others
function renderSortIcon(clickedButton) {
  document.querySelectorAll(".js-sort-icon").forEach((sortIcon) => {
    sortIcon.innerHTML = "";
  });

  const arrowName = sortDirection === "asc" ? "arrow-up" : "arrow-down";

  // renderProductsTable() calls renderIcons(), which turns this <i> into the arrow
  clickedButton.querySelector(".js-sort-icon").innerHTML = `<i data-lucide="${arrowName}" class="size-3.5"></i>`;
}

// text is compared in small letters, so "apple" and "Banana" still go A → Z
function getSortValue(product) {
  const value = product[sortBy];

  if (sortBy === "name" || sortBy === "sku") {
    return value.toLowerCase();
  }

  return value;
}

// sort() changes the array it's called on: here that's the filtered copy, not productList
function sortProducts(products) {
  if (sortBy === "") {
    return;
  }

  products.sort((productA, productB) => {
    const valueA = getSortValue(productA);
    const valueB = getSortValue(productB);
    
    console.table(valueA);

    // descending = the same check, just swap who goes first
    if (sortDirection === "desc") {
      if (valueA > valueB) {
        return -1; // productA goes first
      }
      if (valueA < valueB) {
        return 1; // productB goes first
      }
      return 0;
    }

    // ascending
    if (valueA < valueB) {
      return -1; // productA goes first
    }
    if (valueA > valueB) {
      return 1; // productB goes first
    }
    return 0; // same value: keep their order
  });
}

// show the "No products yet" message only when the list is empty
function renderEmptyState(products) {
  const emptyState = document.querySelector(".js-empty-state");

  if (products.length === 0) {
    emptyState.classList.remove("hidden");
    emptyState.classList.add("flex");
  } else {
    emptyState.classList.add("hidden");
    emptyState.classList.remove("flex");
  }
}

// generate HTML

export function renderProductsTable(products) {
  renderEmptyState(products);

  let productsHTML = "";

  products.forEach((product) => {
    const { id, name, sku, category, qty } = product;
    productsHTML += `<tr class="hover:bg-base-200">
                            <td class="font-medium">${name}</td>
                            <td>${sku}</td>
                            <td><span class="badge badge-soft badge-primary">${category}</span></td>
                            <td>${product.formatPrice()}</td>
                            <td>${qty}</td>
                            <td>
                                <div class="flex justify-end gap-1">
                                    <button class="btn btn-ghost btn-sm btn-square js-edit-button" data-product-id="${id}" aria-label="Edit ${name}">
                                        <i data-lucide="pencil" class="size-4"></i>
                                    </button>
                                    <button class="btn btn-ghost btn-sm btn-square text-error js-delete-button" data-product-id="${id}" data-product-name="${name}" aria-label="Delete ${name}">
                                        <i data-lucide="trash-2" class="size-4"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>`;
  });

  document.querySelector(".js-products-table").innerHTML = productsHTML;

  // the new rows have <i data-lucide> tags, so turn them into icons
  renderIcons();

  // the edit and delete buttons only exist now, so add their listeners after rendering
  document.querySelectorAll(".js-edit-button").forEach((button) => {
    button.addEventListener("click", () => {
      openEditForm(button.dataset.productId);
    });
  });

  document.querySelectorAll(".js-delete-button").forEach((button) => {
    button.addEventListener("click", () => {
      productIdToDelete = button.dataset.productId;
      document.querySelector(".js-delete-name").innerHTML = button.dataset.productName;
      deleteModal.showModal();
    });
  });
}
