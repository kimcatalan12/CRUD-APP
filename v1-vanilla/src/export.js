import { getFilteredProducts } from "./table";
import { renderToast } from "./toast";

// same search, filters and sort as the table, but ALL pages
document.querySelector(".js-export-button").addEventListener("click", () => {
  const products = getFilteredProducts();

  if (products.length === 0) {
    renderToast("Nothing to export: no products match the search and filters.", "warning");
    return;
  }

  const fileName = `products-${getTodayDate()}.csv`;
  downloadFile(makeCSV(products), fileName);

  const productWord = products.length === 1 ? "product" : "products";
  renderToast(`Exported ${products.length} ${productWord} to ${fileName}.`, "info");
});

function makeCSV(products) {
  const lines = ["Name,SKU,Category,Price,Qty"];

  products.forEach((product) => {
    const { name, sku, category, price, qty } = product;

    // plain number (2500, not "₱2,500.00"), so a spreadsheet can add it up
    lines.push(`${toCSVText(name)},${toCSVText(sku)},${toCSVText(category)},${price},${qty}`);
  });

  return lines.join("\n");
}

// "quotes" so a comma in the text doesn't split columns, a " inside is written twice ("")
function toCSVText(text) {
  return `"${text.replaceAll('"', '""')}"`;
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function downloadFile(text, fileName) {
  // ﻿ at the start tells Excel the file is UTF-8 (so ₱ and ñ show correctly)
  const file = new Blob(["﻿" + text], { type: "text/csv" });
  const fileURL = URL.createObjectURL(file);

  const link = document.createElement("a");
  link.href = fileURL;
  link.download = fileName;
  link.click();

  URL.revokeObjectURL(fileURL);
}
