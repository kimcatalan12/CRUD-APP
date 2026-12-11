import { renderIcons } from "./icons";
import { productList } from "./main";
import { saveToStorage } from "./storage";
import { openEditForm } from "./form";
import { openStockModal } from "./stock";
import { escapeHTML } from "./utils/escapeHTML";
import { renderToast } from "./toast";

// delete
const deleteModal = document.querySelector(".js-delete-modal");

let productIdsToDelete = [];
let deleteNameToShow = "";

document.querySelector(".js-confirm-delete-button").addEventListener("click", () => {
  deleteProducts(productIdsToDelete);
  renderToast(`${deleteNameToShow} deleted.`, "info");
});

// deleteName = plain text, escaped here
function openDeleteModal(productIds, deleteName) {
  productIdsToDelete = productIds;
  deleteNameToShow = deleteName;
  document.querySelector(".js-delete-name").innerHTML = escapeHTML(deleteName);
  renderDeleteList(productIds);
  deleteModal.showModal();
}

function renderDeleteList(productIds) {
  const productsToDelete = productList.filter((product) => productIds.includes(product.id));

  let deleteListHTML = "";

  productsToDelete.forEach((product) => {
    deleteListHTML += `<tr>
                         <td class="font-medium">${escapeHTML(product.name)}</td>
                         <td>${escapeHTML(product.sku)}</td>
                         <td>${escapeHTML(product.category)}</td>
                         <td class="text-right">${product.qty}</td>
                       </tr>`;
  });

  document.querySelector(".js-delete-list").innerHTML = deleteListHTML;
}

function removeProduct(productId) {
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
}

function deleteProducts(productIds) {
  productIds.forEach((productId) => {
    removeProduct(productId);
  });

  saveToStorage(productList);
  renderFilteredTable();
}

// bulk delete
const selectAllCheckbox = document.querySelector(".js-select-all-checkbox");
const bulkDeleteBar = document.querySelector(".js-bulk-delete-bar");

let selectedProductIds = [];

selectAllCheckbox.addEventListener("change", () => {
  document.querySelectorAll(".js-row-checkbox").forEach((rowCheckbox) => {
    rowCheckbox.checked = selectAllCheckbox.checked;
  });

  updateSelectedProducts();
});

document.querySelector(".js-bulk-delete-button").addEventListener("click", () => {
  const selectedCount = selectedProductIds.length;
  const productWord = selectedCount === 1 ? "product" : "products";

  openDeleteModal(selectedProductIds, `${selectedCount} ${productWord}`);
});

function updateSelectedProducts() {
  const rowCheckboxes = document.querySelectorAll(".js-row-checkbox");

  selectedProductIds = [];

  rowCheckboxes.forEach((rowCheckbox) => {
    if (rowCheckbox.checked) {
      selectedProductIds.push(rowCheckbox.dataset.productId);
    }
  });

  renderSelectAllCheckbox(rowCheckboxes.length);
  renderBulkDeleteBar();
}

function renderSelectAllCheckbox(rowCount) {
  const selectedCount = selectedProductIds.length;

  selectAllCheckbox.checked = rowCount > 0 && selectedCount === rowCount;
  selectAllCheckbox.indeterminate = selectedCount > 0 && selectedCount < rowCount;
  selectAllCheckbox.disabled = rowCount === 0;
}

function renderBulkDeleteBar() {
  const selectedCount = selectedProductIds.length;

  document.querySelector(".js-selected-count").innerHTML = `${selectedCount} selected`;

  if (selectedCount === 0) {
    bulkDeleteBar.classList.add("hidden");
    bulkDeleteBar.classList.remove("flex");
  } else {
    bulkDeleteBar.classList.remove("hidden");
    bulkDeleteBar.classList.add("flex");
  }
}

// filters
const searchInput = document.querySelector(".js-search-input");
const categoryFilter = document.querySelector(".js-category-filter");
const lowStockFilter = document.querySelector(".js-low-stock-filter");
const rowsSelect = document.querySelector(".js-rows-select");

const lowStockLimit = 5;

let currentPage = 1;

export function renderFirstPage() {
  currentPage = 1;
  renderFilteredTable();
}

searchInput.addEventListener("input", () => {
  renderFirstPage();
});

categoryFilter.addEventListener("change", () => {
  renderFirstPage();
});

lowStockFilter.addEventListener("change", () => {
  renderFirstPage();
});

document.querySelector(".js-reset-button").addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "";
  lowStockFilter.checked = false;
  renderFirstPage();
});

export function getFilteredProducts() {
  const searchText = searchInput.value.trim().toLowerCase();
  const pickedCategory = categoryFilter.value;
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

  return filteredProducts;
}

export function renderFilteredTable() {
  const filteredProducts = getFilteredProducts();
  const rowsPerPage = Number(rowsSelect.value);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / rowsPerPage));

  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const start = (currentPage - 1) * rowsPerPage;
  const end = start + rowsPerPage;
  const pageProducts = filteredProducts.slice(start, end);

  // before renderProductsTable(): its renderIcons() also draws the Prev / Next arrows
  renderPagination(totalPages);
  renderProductsTable(pageProducts);
  renderShowingText(start, pageProducts.length, filteredProducts.length);

  saveStateToUrl();
}

function renderShowingText(start, pageCount, totalCount) {
  const showingText = document.querySelector(".js-showing-text");

  if (totalCount === 0) {
    showingText.innerHTML = "Showing 0 of 0";
    return;
  }

  const firstRow = start + 1;
  const lastRow = start + pageCount;

  showingText.innerHTML = `Showing ${firstRow}–${lastRow} of ${totalCount}`;
}

// rows per page
rowsSelect.addEventListener("change", () => {
  renderFirstPage();
});

// pagination
const pagination = document.querySelector(".js-pagination");

function getPageNumbers(totalPages) {
  if (totalPages <= 7) {
    const pageNumbers = [];

    for (let page = 1; page <= totalPages; page++) {
      pageNumbers.push(page);
    }

    return pageNumbers;
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "...", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }

  return [1, "...", currentPage, "...", totalPages];
}

function renderPagination(totalPages) {
  const prevDisabled = currentPage === 1 ? "disabled" : "";
  const nextDisabled = currentPage === totalPages ? "disabled" : "";

  let paginationHTML = `<button class="btn btn-sm join-item js-page-button" data-page="${currentPage - 1}" aria-label="Previous page" ${prevDisabled}>
                          <i data-lucide="chevron-left" class="size-4"></i>
                          <span class="hidden sm:inline">Prev</span>
                        </button>`;

  getPageNumbers(totalPages).forEach((page) => {
    if (page === "...") {
      paginationHTML += `<button class="btn btn-sm join-item" disabled aria-hidden="true">...</button>`;
      return;
    }

    const activeClass = page === currentPage ? "btn-active" : "";
    const currentAttribute = page === currentPage ? `aria-current="page"` : "";

    paginationHTML += `<button class="btn btn-sm join-item ${activeClass} js-page-button" data-page="${page}" aria-label="Page ${page}" ${currentAttribute}>${page}</button>`;
  });

  paginationHTML += `<button class="btn btn-sm join-item js-page-button" data-page="${currentPage + 1}" aria-label="Next page" ${nextDisabled}>
                       <span class="hidden sm:inline">Next</span>
                       <i data-lucide="chevron-right" class="size-4"></i>
                     </button>`;

  pagination.innerHTML = paginationHTML;

  document.querySelectorAll(".js-page-button").forEach((button) => {
    button.addEventListener("click", () => {
      currentPage = Number(button.dataset.page);
      renderFilteredTable();
    });
  });
}

// sort
let sortBy = "";
let sortDirection = "asc";

document.querySelectorAll(".js-sort-button").forEach((button) => {
  button.addEventListener("click", () => {
    const clickedSortBy = button.dataset.sortBy;

    if (clickedSortBy === sortBy && sortDirection === "asc") {
      sortDirection = "desc";
    } else {
      sortDirection = "asc";
    }

    sortBy = clickedSortBy;
    renderSortIcon(button);
    renderFirstPage();
  });
});

function renderSortIcon(clickedButton) {
  document.querySelectorAll(".js-sort-icon").forEach((sortIcon) => {
    sortIcon.innerHTML = "";
  });

  const arrowName = sortDirection === "asc" ? "arrow-up" : "arrow-down";

  clickedButton.querySelector(".js-sort-icon").innerHTML = `<i data-lucide="${arrowName}" class="size-3.5"></i>`;

  document.querySelectorAll(".js-sort-button").forEach((sortButton) => {
    sortButton.closest("th").removeAttribute("aria-sort");
  });
  clickedButton.closest("th").setAttribute("aria-sort", sortDirection === "asc" ? "ascending" : "descending");
}

// URL (?search=...&page=2): a refresh or a copied link opens the same view

const sortableColumns = ["name", "sku", "price", "qty"];

function saveStateToUrl() {
  const params = new URLSearchParams();
  const searchText = searchInput.value.trim();

  if (searchText !== "") {
    params.set("search", searchText);
  }
  if (categoryFilter.value !== "") {
    params.set("category", categoryFilter.value);
  }
  if (lowStockFilter.checked) {
    params.set("lowStock", "1");
  }
  if (sortBy !== "") {
    params.set("sortBy", sortBy);
    params.set("sortDirection", sortDirection);
  }
  if (currentPage !== 1) {
    params.set("page", currentPage);
  }
  if (rowsSelect.value !== "10") {
    params.set("rows", rowsSelect.value);
  }

  const queryString = params.toString();
  const newUrl = queryString === "" ? location.pathname : `?${queryString}`;

  // replaceState, not pushState: no Back-button step for every letter typed
  history.replaceState(null, "", newUrl);
}

// call after renderCategoryOptions(), so the category options exist
export function loadStateFromUrl() {
  const params = new URLSearchParams(location.search);

  searchInput.value = params.get("search") ?? "";
  categoryFilter.value = params.get("category") ?? "";
  lowStockFilter.checked = params.get("lowStock") === "1";

  rowsSelect.value = params.get("rows") ?? "10";
  // ?rows=7 isn't an option: the select would be empty → 0 rows per page
  if (rowsSelect.value === "") {
    rowsSelect.value = "10";
  }

  const urlSortBy = params.get("sortBy");
  if (sortableColumns.includes(urlSortBy)) {
    sortBy = urlSortBy;
    sortDirection = params.get("sortDirection") === "desc" ? "desc" : "asc";
    renderSortIcon(document.querySelector(`.js-sort-button[data-sort-by="${sortBy}"]`));
  }

  // a page that's too big (ex: 999) is fixed in renderFilteredTable()
  const urlPage = Number(params.get("page"));
  currentPage = urlPage >= 1 ? Math.floor(urlPage) : 1;
}

function getSortValue(product) {
  const value = product[sortBy];

  if (sortBy === "name" || sortBy === "sku") {
    return value.toLowerCase();
  }

  return value;
}

function sortProducts(products) {
  if (sortBy === "") {
    products.sort((productA, productB) => productB.updatedAt - productA.updatedAt);
    return;
  }

  products.sort((productA, productB) => {
    const valueA = getSortValue(productA);
    const valueB = getSortValue(productB);

    if (sortDirection === "desc") {
      if (valueA > valueB) {
        return -1;
      }
      if (valueA < valueB) {
        return 1;
      }
      return 0;
    }

    if (valueA < valueB) {
      return -1;
    }
    if (valueA > valueB) {
      return 1;
    }
    return 0;
  });
}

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

// table rows

export function renderProductsTable(products) {
  renderEmptyState(products);

  let productsHTML = "";

  products.forEach((product) => {
    const { id, qty } = product;
    const name = escapeHTML(product.name);
    const sku = escapeHTML(product.sku);
    const category = escapeHTML(product.category);

    // hover base-300: table-zebra already paints every 2nd row base-200
    productsHTML += `<tr class="hover:bg-base-300">
                            <td>
                                <input type="checkbox" class="checkbox checkbox-sm js-row-checkbox" data-product-id="${id}" aria-label="Select ${name}">
                            </td>
                            <td>
                                <!-- tooltip-right: tooltip-left would be cut off at the table's left edge -->
                                <div class="flex gap-1">
                                    <div class="tooltip tooltip-right" data-tip="Stock in / out: change the qty without the edit form">
                                        <button class="btn btn-ghost btn-sm btn-square js-stock-button" data-product-id="${id}" aria-label="Stock in or out ${name}">
                                            <i data-lucide="arrow-up-down" class="size-4"></i>
                                        </button>
                                    </div>
                                    <div class="tooltip tooltip-right" data-tip="Edit this product">
                                        <button class="btn btn-ghost btn-sm btn-square js-edit-button" data-product-id="${id}" aria-label="Edit ${name}">
                                            <i data-lucide="pencil" class="size-4"></i>
                                        </button>
                                    </div>
                                    <div class="tooltip tooltip-right" data-tip="Delete this product">
                                        <button class="btn btn-ghost btn-sm btn-square text-error js-delete-button" data-product-id="${id}" data-product-name="${name}" aria-label="Delete ${name}">
                                            <i data-lucide="trash-2" class="size-4"></i>
                                        </button>
                                    </div>
                                </div>
                            </td>
                            <td class="font-medium">${name}</td>
                            <td>${sku}</td>
                            <td><span class="badge badge-soft badge-primary">${category}</span></td>
                            <td>${product.formatPrice()}</td>
                            <td>${qty}</td>
                        </tr>`;
  });

  document.querySelector(".js-products-table").innerHTML = productsHTML;

  renderIcons();

  document.querySelectorAll(".js-stock-button").forEach((button) => {
    button.addEventListener("click", () => {
      openStockModal(button.dataset.productId);
    });
  });

  document.querySelectorAll(".js-edit-button").forEach((button) => {
    button.addEventListener("click", () => {
      openEditForm(button.dataset.productId);
    });
  });

  document.querySelectorAll(".js-delete-button").forEach((button) => {
    button.addEventListener("click", () => {
      // dataset gives the plain (unescaped) name, openDeleteModal() escapes it
      openDeleteModal([button.dataset.productId], `"${button.dataset.productName}"`);
    });
  });

  document.querySelectorAll(".js-row-checkbox").forEach((rowCheckbox) => {
    rowCheckbox.addEventListener("change", () => {
      updateSelectedProducts();
    });
  });

  // new rows start unticked, so this also clears the selection
  updateSelectedProducts();
}
