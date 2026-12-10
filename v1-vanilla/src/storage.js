const defaultProducts = [
  {
    id: "1",
    sku: "KB-001",
    name: "Mechanical Keyboard",
    category: "Electronics",
    price: 2500,
    qty: 12,
  },
  {
    id: "2",
    sku: "MS-002",
    name: "Wireless Mouse",
    category: "Electronics",
    price: 850,
    qty: 30,
  },
  {
    id: "3",
    sku: "NB-003",
    name: "Spiral Notebook",
    category: "Stationery",
    price: 75,
    qty: 100,
  },
  {
    id: "4",
    sku: "CH-004",
    name: "Office Chair",
    category: "Furniture",
    price: 4200,
    qty: 0,
  },
  {
    id: "5",
    sku: "CT-005",
    name: "Computer Table",
    category: "Furniture",
    price: 670,
    qty: 1,
  },
  {
    id: "6",
    sku: "PN-006",
    name: "Ballpoint Pen",
    category: "Stationery",
    price: 15,
    qty: 250,
  },
  {
    id: "7",
    sku: "MN-007",
    name: "LED Monitor",
    category: "Electronics",
    price: 7800,
    qty: 4,
  },
  {
    id: "8",
    sku: "BS-008",
    name: "Bookshelf",
    category: "Furniture",
    price: 3150,
    qty: 6,
  },
  {
    id: "9",
    sku: "HP-009",
    name: "Headphones",
    category: "Electronics",
    price: 1299.5,
    qty: 18,
  },
  {
    id: "10",
    sku: "ST-010",
    name: "Stapler",
    category: "Stationery",
    price: 120,
    qty: 2,
  },
  {
    id: "11",
    sku: "DK-011",
    name: "Standing Desk",
    category: "Furniture",
    price: 12500,
    qty: 3,
  },
  {
    id: "12",
    sku: "US-012",
    name: "USB Flash Drive",
    category: "Electronics",
    price: 399,
    qty: 45,
  },
  {
    id: "13",
    sku: "HL-013",
    name: "Highlighter Set",
    category: "Stationery",
    price: 95,
    qty: 60,
  },
  {
    id: "14",
    sku: "LP-014",
    name: "Desk Lamp",
    category: "Furniture",
    price: 890,
    qty: 9,
  },
  {
    id: "15",
    sku: "WC-015",
    name: "Webcam",
    category: "Electronics",
    price: 1750,
    qty: 0,
  },
  {
    id: "16",
    sku: "PP-016",
    name: "Bond Paper Ream",
    category: "Stationery",
    price: 260,
    qty: 35,
  },
  {
    id: "17",
    sku: "FC-017",
    name: "Filing Cabinet",
    category: "Furniture",
    price: 5400,
    qty: 2,
  },
  {
    id: "18",
    sku: "PB-018",
    name: "Power Bank",
    category: "Electronics",
    price: 1100,
    qty: 22,
  },
  {
    id: "19",
    sku: "SN-019",
    name: "Sticky Notes",
    category: "Stationery",
    price: 45,
    qty: 5,
  },
  {
    id: "20",
    sku: "SF-020",
    name: "Sofa",
    category: "Furniture",
    price: 15999,
    qty: 1,
  },
  {
    id: "21",
    sku: "SP-021",
    name: "Bluetooth Speaker",
    category: "Electronics",
    price: 2350,
    qty: 14,
  },
];

export let products;

// ! TEST ONLY: makes 100 fake products to test pagination with many pages
// * to use: uncomment the block below, then refresh the page
// * to stop: comment it again, then run localStorage.removeItem("products") in the console and refresh
// ? it runs on every refresh, so your saved products are replaced with new random ones each time

// const testCategories = ["Electronics", "Stationery", "Furniture"];
// const testProducts = [];

// for (let i = 1; i <= 100; i++) {
//   testProducts.push({
//     id: String(i),
//     sku: `TS-${i}`,
//     name: `Test Product ${i}`,
//     category: testCategories[i % 3],
//     price: Math.round(Math.random() * 5000),
//     qty: Math.round(Math.random() * 50),
//   });
// }

// saveToStorage(testProducts);


loadFromStorage();

export function loadFromStorage() {
  products = JSON.parse(localStorage.getItem("products")) || defaultProducts;
}

export function saveToStorage(productList) {
  localStorage.setItem("products", JSON.stringify(productList));
}

export const categories = ["Electronics", "Stationery", "Furniture"];