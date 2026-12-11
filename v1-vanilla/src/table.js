import { renderIcons } from "./icons";
import { productList } from "./main";
import { saveToStorage } from "./storage";
import { openEditForm } from "./form";
import { openStockModal } from "./stock";
import { escapeHTML } from "./utils/escapeHTML";
import { renderToast } from "./toast";

// button modal part
const deleteModal = document.querySelector(".js-delete-modal");

// remembers which products the delete modal is asking about
// one id (trash button on a row) or many ids (Delete selected)
let productIdsToDelete = [];
// what the modal and the toast call them: "Keyboard" (with quotes) or 3 products
let deleteNameToShow = "";

// the modal's Delete button: only here do the products really get removed
document.querySelector(".js-confirm-delete-button").addEventListener("click", () => {
  deleteProducts(productIdsToDelete);
  // info (blue), not success: deleting isn't "good news", just a heads-up that it's gone
  renderToast(`${deleteNameToShow} deleted.`, "info");
});

// fills the modal title, then opens it
// ex: Delete "Keyboard"?  or  Delete 3 products?
// deleteName = plain text, it's escaped here (and renderToast escapes it on its own)
function openDeleteModal(productIds, deleteName) {
  productIdsToDelete = productIds;
  deleteNameToShow = deleteName;
  document.querySelector(".js-delete-name").innerHTML = escapeHTML(deleteName);
  renderDeleteList(productIds);
  deleteModal.showModal();
}

// shows a row for each product that will be deleted, so the user can check before clicking Delete
function renderDeleteList(productIds) {
  // filter() keeps the products whose id is in productIds (same order as productList)
  const productsToDelete = productList.filter((product) => productIds.includes(product.id));

  let deleteListHTML = "";

  productsToDelete.forEach((product) => {
    // escapeHTML: name, sku and category are typed or imported by people
    deleteListHTML += `<tr>
                         <td class="font-medium">${escapeHTML(product.name)}</td>
                         <td>${escapeHTML(product.sku)}</td>
                         <td>${escapeHTML(product.category)}</td>
                         <td class="text-right">${product.qty}</td>
                       </tr>`;
  });

  document.querySelector(".js-delete-list").innerHTML = deleteListHTML;
}

// only takes the product out of productList, no save / render here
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

  // save and re-render only once, after all of them are removed
  saveToStorage(productList);
  renderFilteredTable();
}

// bulk delete part
const selectAllCheckbox = document.querySelector(".js-select-all-checkbox");
const bulkDeleteBar = document.querySelector(".js-bulk-delete-bar");

// ids of the checked rows (only the page you're looking at)
let selectedProductIds = [];

// header checkbox: tick or untick every row on this page
selectAllCheckbox.addEventListener("change", () => {
  document.querySelectorAll(".js-row-checkbox").forEach((rowCheckbox) => {
    rowCheckbox.checked = selectAllCheckbox.checked;
  });

  updateSelectedProducts();
});

document.querySelector(".js-bulk-delete-button").addEventListener("click", () => {
  const selectedCount = selectedProductIds.length;
  // "1 product" / "3 products"
  const productWord = selectedCount === 1 ? "product" : "products";

  openDeleteModal(selectedProductIds, `${selectedCount} ${productWord}`);
});

// reads which row checkboxes are ticked, then updates the bar and the header checkbox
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

// header checkbox: ticked when every row is, a dash (–) when only some are
function renderSelectAllCheckbox(rowCount) {
  const selectedCount = selectedProductIds.length;

  selectAllCheckbox.checked = rowCount > 0 && selectedCount === rowCount;
  // indeterminate = the "dash" look, only JS can set it (there is no HTML attribute for it)
  selectAllCheckbox.indeterminate = selectedCount > 0 && selectedCount < rowCount;
  // nothing to select on an empty table
  selectAllCheckbox.disabled = rowCount === 0;
}

// the "3 selected / Delete selected" bar, only shown when at least 1 row is checked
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

// search + category + low-stock filter part
const searchInput = document.querySelector(".js-search-input");
const categoryFilter = document.querySelector(".js-category-filter");
const lowStockFilter = document.querySelector(".js-low-stock-filter");
const rowsSelect = document.querySelector(".js-rows-select");

// a product with this qty or less counts as low stock
const lowStockLimit = 5;

// which page of the table is showing, starts at 1
let currentPage = 1;

// a new search / filter / sort / rows choice changes the whole list, so start again on page 1
// export = form.js and stock.js use it too, so a saved product is seen at the top of page 1
export function renderFirstPage() {
  currentPage = 1;
  renderFilteredTable();
}

// "input" runs on every letter typed or deleted (and when the x clears the box)
searchInput.addEventListener("input", () => {
  renderFirstPage();
});

// "change" runs when a different option is picked in the dropdown
categoryFilter.addEventListener("change", () => {
  renderFirstPage();
});

// a checkbox also fires "change" when it's switched on or off
lowStockFilter.addEventListener("change", () => {
  renderFirstPage();
});

// Reset button: empty the search, go back to "All categories", switch off low stock
document.querySelector(".js-reset-button").addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "";
  lowStockFilter.checked = false;
  renderFirstPage();
});

// the products that match the search text AND the picked category AND low stock (if on), sorted
// all pages, not just the one on screen (the CSV export uses this too)
export function getFilteredProducts() {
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

  return filteredProducts;
}

// shows one page of the filtered + sorted products
export function renderFilteredTable() {
  const filteredProducts = getFilteredProducts();
  const rowsPerPage = Number(rowsSelect.value);

  // Math.ceil rounds UP: 21 products / 5 rows = 4.2 → 5 pages
  // Math.max(1, ...) = at least 1 page, even when no products match
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / rowsPerPage));

  // after a delete the last page can disappear, so move back to the new last page
  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  // page 1 = index 0 to 4, page 2 = index 5 to 9, ... (with 5 rows per page)
  // slice() copies part of the array: from start up to (not including) end
  const start = (currentPage - 1) * rowsPerPage;
  const end = start + rowsPerPage;
  const pageProducts = filteredProducts.slice(start, end);

  // before renderProductsTable(), because that one calls renderIcons() for the Prev / Next arrows too
  renderPagination(totalPages);
  renderProductsTable(pageProducts);
  renderShowingText(start, pageProducts.length, filteredProducts.length);

  // every search / filter / sort / page / rows change comes through here, so one call covers all
  saveStateToUrl();
}

// "Showing 11–20 of 57": which rows are on this page, out of all the products that match
function renderShowingText(start, pageCount, totalCount) {
  const showingText = document.querySelector(".js-showing-text");

  if (totalCount === 0) {
    showingText.innerHTML = "Showing 0 of 0";
    return;
  }

  // start is an index (counts from 0), people count rows from 1
  const firstRow = start + 1;
  // the last page can have fewer rows, so use how many are really on this page
  const lastRow = start + pageCount;

  showingText.innerHTML = `Showing ${firstRow}–${lastRow} of ${totalCount}`;
}

// rows per page part
rowsSelect.addEventListener("change", () => {
  renderFirstPage();
});

// pagination part
const pagination = document.querySelector(".js-pagination");

// which page buttons to show, "..." = the pages that are skipped
// always 7 spots or fewer, so the row never gets too long
// ex: 20 pages → [1, 2, 3, 4, 5, "...", 20] or [1, "...", 10, "...", 20]
function getPageNumbers(totalPages) {
  // 7 pages or fewer all fit, so show every number
  if (totalPages <= 7) {
    const pageNumbers = [];

    for (let page = 1; page <= totalPages; page++) {
      pageNumbers.push(page);
    }

    return pageNumbers;
  }

  // near the start: 1 2 3 4 5 ... 20
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "...", totalPages];
  }

  // near the end: 1 ... 16 17 18 19 20
  if (currentPage >= totalPages - 3) {
    return [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }

  // in the middle: 1 ... 10 ... 20 (only the current page)
  return [1, "...", currentPage, "...", totalPages];
}

function renderPagination(totalPages) {
  // disabled buttons can't be clicked, so Prev can't go below page 1 and Next can't go past the last page
  const prevDisabled = currentPage === 1 ? "disabled" : "";
  const nextDisabled = currentPage === totalPages ? "disabled" : "";

  // on phones only the arrow shows (hidden sm:inline), so the whole row fits on a small screen
  // aria-label = what a screen reader says, since the word "Prev" is hidden there
  let paginationHTML = `<button class="btn btn-sm join-item js-page-button" data-page="${currentPage - 1}" aria-label="Previous page" ${prevDisabled}>
                          <i data-lucide="chevron-left" class="size-4"></i>
                          <span class="hidden sm:inline">Prev</span>
                        </button>`;

  getPageNumbers(totalPages).forEach((page) => {
    // "..." is only a gap: disabled and no js-page-button class, so it can't be clicked
    if (page === "...") {
      paginationHTML += `<button class="btn btn-sm join-item" disabled>...</button>`;
      return;
    }

    const activeClass = page === currentPage ? "btn-active" : "";

    paginationHTML += `<button class="btn btn-sm join-item ${activeClass} js-page-button" data-page="${page}">${page}</button>`;
  });

  paginationHTML += `<button class="btn btn-sm join-item js-page-button" data-page="${currentPage + 1}" aria-label="Next page" ${nextDisabled}>
                       <span class="hidden sm:inline">Next</span>
                       <i data-lucide="chevron-right" class="size-4"></i>
                     </button>`;

  pagination.innerHTML = paginationHTML;

  // the buttons only exist now, so add their listeners after rendering (same as edit / delete)
  document.querySelectorAll(".js-page-button").forEach((button) => {
    button.addEventListener("click", () => {
      currentPage = Number(button.dataset.page);
      renderFilteredTable();
    });
  });
}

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
    renderFirstPage();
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

// URL part
// the search, filters, sort and page are kept in the URL after the "?"
// ex: ?search=mouse&category=Electronics&sortBy=price&sortDirection=desc&page=2
// so a refresh (F5) or a copied link opens the same view

// the columns that can be sorted (anything else in the URL is ignored)
const sortableColumns = ["name", "sku", "price", "qty"];

// writes the current choices into the URL, called by renderFilteredTable()
function saveStateToUrl() {
  // URLSearchParams = a helper that builds the "a=1&b=2" text for you
  const params = new URLSearchParams();
  const searchText = searchInput.value.trim();

  // only add what is different from the start, so a fresh page keeps a clean URL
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

  // toString() = "search=mouse&page=2" (spaces and symbols are made URL-safe for you)
  const queryString = params.toString();
  // nothing to remember = just the page path, so no lonely "?" at the end
  const newUrl = queryString === "" ? location.pathname : `?${queryString}`;

  // changes the address bar WITHOUT reloading the page
  // replaceState (not pushState) = no new Back-button step for every letter typed
  history.replaceState(null, "", newUrl);
}

// reads the URL when the page opens and puts the choices back
// main.js calls it after renderCategoryOptions(), so the category options already exist
export function loadStateFromUrl() {
  // location.search = the part after the "?" in the address bar
  const params = new URLSearchParams(location.search);

  // get() gives null when the key is not in the URL, so ?? "" = use "" instead
  searchInput.value = params.get("search") ?? "";
  // a category that isn't an option leaves the dropdown on "All categories" by itself
  categoryFilter.value = params.get("category") ?? "";
  lowStockFilter.checked = params.get("lowStock") === "1";

  rowsSelect.value = params.get("rows") ?? "10";
  // ex: ?rows=7 is not an option, so the select would be empty → Number("") = 0 rows per page
  if (rowsSelect.value === "") {
    rowsSelect.value = "10";
  }

  const urlSortBy = params.get("sortBy");
  if (sortableColumns.includes(urlSortBy)) {
    sortBy = urlSortBy;
    sortDirection = params.get("sortDirection") === "desc" ? "desc" : "asc";
    renderSortIcon(document.querySelector(`.js-sort-button[data-sort-by="${sortBy}"]`));
  }

  // Number(null) = 0 and Number("abc") = NaN, both fail ">= 1", so they go to page 1
  // a page that's too big (ex: 999) is fixed later by renderFilteredTable()
  const urlPage = Number(params.get("page"));
  currentPage = urlPage >= 1 ? Math.floor(urlPage) : 1;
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
  // no header clicked: the newest added / edited / stocked product goes first
  if (sortBy === "") {
    // b - a: a bigger number (newer time) goes first
    products.sort((productA, productB) => productB.updatedAt - productA.updatedAt);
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
    const { id, qty } = product;
    // escaped once here, then used in every spot below (text AND attributes like aria-label)
    const name = escapeHTML(product.name);
    const sku = escapeHTML(product.sku);
    const category = escapeHTML(product.category);

    // hover is base-300 (one step darker): table-zebra already paints every 2nd row base-200, so base-200 hover wouldn't show there
    productsHTML += `<tr class="hover:bg-base-300">
                            <td>
                                <input type="checkbox" class="checkbox checkbox-sm js-row-checkbox" data-product-id="${id}" aria-label="Select ${name}">
                            </td>
                            <td>
                                <!-- Actions is the 2nd column (on screen on phones without scrolling sideways) -->
                                <!-- tooltip-right: the buttons are near the left edge, so the text opens to the right (stays inside the table) -->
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

  // the new rows have <i data-lucide> tags, so turn them into icons
  renderIcons();

  // the stock, edit and delete buttons only exist now, so add their listeners after rendering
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
      // [ ] = an array with just this one id, so it uses the same delete as the bulk button
      // dataset gives the name back as normal text (&quot; → "), so escape it again for innerHTML
      // plain name: openDeleteModal() escapes it
      openDeleteModal([button.dataset.productId], `"${button.dataset.productName}"`);
    });
  });

  // a checkbox fires "change" when it's ticked or unticked
  document.querySelectorAll(".js-row-checkbox").forEach((rowCheckbox) => {
    rowCheckbox.addEventListener("change", () => {
      updateSelectedProducts();
    });
  });

  // new rows start unticked, so a new page / filter / sort / delete clears the selection too
  updateSelectedProducts();
}
