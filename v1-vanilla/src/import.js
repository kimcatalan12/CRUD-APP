import { Product, productList } from "./main";
import { renderFirstPage } from "./table";
import { categories, saveToStorage } from "./storage";
import { renderToast } from "./toast";

const importInput = document.querySelector(".js-import-input");
const importModal = document.querySelector(".js-import-modal");

// must match the Export CSV columns
const csvHeader = "Name,SKU,Category,Price,Qty";

document.querySelector(".js-import-button").addEventListener("click", () => {
  importInput.click();
});

importInput.addEventListener("change", async () => {
  const file = importInput.files[0];

  if (!file) {
    return;
  }

  try {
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

  // Excel on Windows ends lines with \r\n
  const lines = csvText.replaceAll("\r", "").split("\n");

  if (lines[0].trim().toLowerCase() !== csvHeader.toLowerCase()) {
    renderImportResult(`Nothing imported. The first line must be: ${csvHeader}`, []);
    return;
  }

  const usedSkus = productList.map((product) => product.sku.toLowerCase());
  const skippedRows = [];
  const now = Date.now();
  let importedCount = 0;

  lines.forEach((line, index) => {
    if (index === 0 || line.trim() === "") {
      return;
    }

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
        updatedAt: now,
      })
    );

    usedSkus.push(sku.toLowerCase());
    importedCount++;
  });

  if (importedCount > 0) {
    saveToStorage(productList);
    renderFirstPage();
  }

  const productWord = importedCount === 1 ? "product" : "products";

  if (skippedRows.length === 0 && importedCount > 0) {
    renderToast(`Imported ${importedCount} ${productWord}.`);
    return;
  }

  renderImportResult(`Imported ${importedCount} ${productWord}, skipped ${skippedRows.length}.`, skippedRows);
}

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
  if (!(price >= 0.01)) {
    return "Price must be a number, 0.01 or more (ex: 2500, not ₱2,500.00)";
  }
  // Number("") = 0, so an empty qty is checked by itself
  if (qtyText === "" || !Number.isInteger(qty) || qty < 0) {
    return "Qty must be a whole number, 0 or more";
  }

  return "";
}

// splits one CSV line into its values (the opposite of toCSVText() in export.js)
function parseCSVLine(line) {
  const values = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const letter = line[i];

    if (insideQuotes) {
      if (letter === '"' && line[i + 1] === '"') {
        // "" inside quotes = one real " in the text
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
      values.push(value.trim());
      value = "";
    } else {
      value += letter;
    }
  }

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
