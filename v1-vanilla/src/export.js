import { getFilteredProducts } from "./table";
import { renderToast } from "./toast";

// exports what the table is showing: same search, filters and sort, but ALL pages
document.querySelector(".js-export-button").addEventListener("click", () => {
  const products = getFilteredProducts();

  // an empty file (only the header line) is no use, so say why nothing downloaded
  if (products.length === 0) {
    renderToast("Nothing to export: no products match the search and filters.", "warning");
    return;
  }

  const fileName = `products-${getTodayDate()}.csv`;
  downloadFile(makeCSV(products), fileName);

  const productWord = products.length === 1 ? "product" : "products";
  renderToast(`Exported ${products.length} ${productWord} to ${fileName}.`, "info");
});

// CSV = one line per row, values separated by commas
// Name,SKU,Category,Price,Qty
// "Mechanical Keyboard","KB-001","Electronics",2500,12
function makeCSV(products) {
  const lines = ["Name,SKU,Category,Price,Qty"];

  products.forEach((product) => {
    const { name, sku, category, price, qty } = product;

    // price as a plain number (2500, not "₱2,500.00"), so a spreadsheet can still add it up
    lines.push(`${toCSVText(name)},${toCSVText(sku)},${toCSVText(category)},${price},${qty}`);
  });

  // \n = new line
  return lines.join("\n");
}

// a comma inside a name (ex: Chair, Black) would split it into 2 columns,
// so text goes inside "quotes", and a " inside the text is written twice ("")
function toCSVText(text) {
  return `"${text.replaceAll('"', '""')}"`;
}

// ex: "2026-12-10"
function getTodayDate() {
  // toISOString() = "2026-12-10T08:30:00.000Z", the first 10 letters are the date
  return new Date().toISOString().slice(0, 10);
}

// ? the browser can't save a file from a string directly, so:
// ? Blob = the text as a file, URL.createObjectURL = a temporary link to it,
// ? <a download> = clicking that link saves it instead of opening it
function downloadFile(text, fileName) {
  // ﻿ at the start tells Excel the file is UTF-8, so ₱ or ñ don't turn into strange letters
  const file = new Blob(["﻿" + text], { type: "text/csv" });
  const fileURL = URL.createObjectURL(file);

  const link = document.createElement("a");
  link.href = fileURL;
  link.download = fileName;
  link.click();

  // the link isn't needed anymore, free the memory
  URL.revokeObjectURL(fileURL);
}
