import { products } from "./storage";
import { renderFilteredTable, loadStateFromUrl } from "./table";
import { renderIcons } from "./icons";
import { renderCategoryOptions } from "./form";
import "./export";
import "./import";

renderIcons();

export class Product {
  id;
  sku;
  name;
  category;
  price;
  qty;
  // last added / edited / stocked (Date.now()), newest shows first
  updatedAt;

  constructor({ id, sku, name, category, price, qty, updatedAt }) {
    this.id = id;
    this.sku = sku;
    this.name = name;
    this.category = category;
    this.price = Number(price);
    this.qty = qty;
    // old saved products don't have it → 0, they stay below newer changes
    this.updatedAt = updatedAt ?? 0;
  }

  formatPrice() {
    return this.price.toLocaleString("en-PH", { style: "currency", currency: "PHP" });
  }
}

export const productList = products.map((productDetails) => new Product(productDetails));

renderCategoryOptions();
// after the category options exist, before the first render
loadStateFromUrl();
renderFilteredTable();