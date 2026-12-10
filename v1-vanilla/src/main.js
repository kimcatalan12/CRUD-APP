// first, so the colors switch before anything else is drawn
import "./theme";
import { products } from "./storage";
import { renderFilteredTable, loadStateFromUrl } from "./table";
import { renderIcons } from "./icons";
import { renderCategoryOptions } from "./form";
import "./export";

renderIcons();

export class Product {
  id;
  sku;
  name;
  category;
  price;
  qty;

  constructor({ id, sku, name, category, price, qty }) {
    this.id = id;
    this.sku = sku;
    this.name = name;
    this.category = category;
    this.price = Number(price);
    this.qty = qty;
  }

  formatPrice() {
    return this.price.toLocaleString("en-PH", { style: "currency", currency: "PHP" });
  }
}

export const productList = products.map((productDetails) => new Product(productDetails));

renderCategoryOptions();
// after the category options exist, before the first render
loadStateFromUrl();
// goes through the filters, sort and rows per page, not just the raw list
renderFilteredTable();