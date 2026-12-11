import { Product, productList } from "./main";
import { renderFirstPage } from "./table";
import { categories, saveToStorage } from "./storage";
import { renderToast } from "./toast";

const importInput = document.querySelector(".js-import-input");
const importModal = document.querySelector(".js-import-modal");

// the first line the file must have: the same columns the Export CSV button makes
const csvHeader = "Name,SKU,Category,Price,Qty";

// the Import button "clicks" the hidden file input, which opens the browser's choose-a-file window
document.querySelector(".js-import-button").addEventListener("click", () => {
  importInput.click();
});

// "change" runs after a file is picked
importInput.addEventListener("change", async () => {
  // .files = the picked files, [0] = the first (and only) one
  const file = importInput.files[0];

  if (!file) {
    return;
  }

  try {
    // file.text() reads the whole file as one string, it takes a moment, so await
    const csvText = await file.text();
    importProducts(csvText);
  } catch (error) {
    renderImportResult("The file could not be read.", []);
  }

  // empty the input, so picking the SAME file again still fires "change"
  importInput.value = "";
});

function importProducts(csvText) {
  // the export starts with an invisible mark (﻿) for Excel, take it off first
  if (csvText.startsWith("﻿")) {
    csvText = csvText.slice(1);
  }

  // Excel on Windows ends lines with \r\n, so remove \r, then cut at every new line
  const lines = csvText.replaceAll("\r", "").split("\n");

  if (lines[0].trim().toLowerCase() !== csvHeader.toLowerCase()) {
    renderImportResult(`Nothing imported. The first line must be: ${csvHeader}`, []);
    return;
  }

  // SKUs that are taken: the ones already in the table + the ones added from this file
  // small letters, so "kb-001" and "KB-001" count as the same
  const usedSkus = productList.map((product) => product.sku.toLowerCase());
  const skippedRows = [];
  const now = Date.now();
  let importedCount = 0;

  lines.forEach((line, index) => {
    // index 0 is the header, and empty lines (ex: the last one) are not products
    if (index === 0 || line.trim() === "") {
      return;
    }

    // row number like in Excel: the header is row 1
    const rowNumber = index + 1;
    const values = parseCSVLine(line);
    const rowError = getRowError(values, usedSkus);

    if (rowError !== "") {
      skippedRows.push(`Row ${rowNumber}: ${rowError}`);
      return;
    }

    const [name, sku, category, price, qty] = values;

    productList.push(
      new Product({
        // many products are made in the same millisecond, so the row number keeps each id different
        id: `${now}-${rowNumber}`,
        name,
        sku,
        category,
        price,
        qty: Number(qty),
        // newest first: the imported products show at the top, in the file's order
        updatedAt: now,
      })
    );

    usedSkus.push(sku.toLowerCase());
    importedCount++;
  });

  // save and re-render only once, after all the rows
  if (importedCount > 0) {
    saveToStorage(productList);
    renderFirstPage();
  }

  const productWord = importedCount === 1 ? "product" : "products";

  // everything went in: a toast is enough, nothing to read in a modal
  if (skippedRows.length === 0 && importedCount > 0) {
    renderToast(`Imported ${importedCount} ${productWord}.`);
    return;
  }

  // some rows were skipped (or none were imported): the modal lists which rows and why
  renderImportResult(`Imported ${importedCount} ${productWord}, skipped ${skippedRows.length}.`, skippedRows);
}

// "" = the row is OK, any other text = why it's skipped
function getRowError(values, usedSkus) {
  if (values.length !== 5) {
    return `needs 5 values (${csvHeader}), found ${values.length}`;
  }

  const [name, sku, category, priceText, qtyText] = values;
  const price = Number(priceText);
  const qty = Number(qtyText);

  if (name === "") {
    return "Name is empty";
  }
  if (sku === "") {
    return "SKU is empty";
  }
  if (usedSkus.includes(sku.toLowerCase())) {
    return "this SKU already exists";
  }
  if (!categories.includes(category)) {
    return `Category must be ${categories.join(", ")}`;
  }
  // Number("abc") = NaN, and NaN >= 0.01 is false, so text fails here too
  if (!(price >= 0.01)) {
    return "Price must be a number, 0.01 or more (ex: 2500, not ₱2,500.00)";
  }
  // Number("") = 0, so an empty qty is checked by itself
  if (qtyText === "" || !Number.isInteger(qty) || qty < 0) {
    return "Qty must be a whole number, 0 or more";
  }

  return "";
}

// splits one CSV line into its values, the opposite of toCSVText() in export.js
// ex: "Chair, Black","CH-1",Furniture,100,2 → ["Chair, Black", "CH-1", "Furniture", "100", "2"]
function parseCSVLine(line) {
  const values = [];
  let value = "";
  // true while reading between "quotes", where a comma is part of the text, not a separator
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const letter = line[i];

    if (insideQuotes) {
      if (letter === '"' && line[i + 1] === '"') {
        // "" inside quotes = one real " in the text, skip the second one
        value += '"';
        i++;
      } else if (letter === '"') {
        insideQuotes = false;
      } else {
        value += letter;
      }
    } else if (letter === '"') {
      insideQuotes = true;
    } else if (letter === ",") {
      // a comma outside quotes = this value is done, start the next one
      values.push(value.trim());
      value = "";
    } else {
      value += letter;
    }
  }

  // the last value has no comma after it
  values.push(value.trim());

  return values;
}

function renderImportResult(summary, skippedRows) {
  let skippedHTML = "";

  skippedRows.forEach((skippedRow) => {
    skippedHTML += `<li>${skippedRow}</li>`;
  });

  document.querySelector(".js-import-summary").innerHTML = summary;
  document.querySelector(".js-import-skipped-list").innerHTML = skippedHTML;
  importModal.showModal();
}
