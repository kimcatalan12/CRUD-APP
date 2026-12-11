# CRUD Template

A ready-to-use **CRUD template** (Create, Read, Update, Delete) for managing a list of items, built with plain JavaScript, Tailwind CSS and daisyUI. The example data is a product list for a small store, but you can change the fields, categories and wording to fit your own app: inventory, contacts, orders, books, and so on.

No framework and no backend: open it, run it, and start changing it.

![CRUD Template: product table with search, filters, sorting and pagination](docs/screenshot-desktop.png)

<p align="center">
  <img src="docs/screenshot-delete.png" alt="Delete confirm listing the 2 checked products" width="64%">
  &nbsp;
  <img src="docs/screenshot-mobile.png" alt="The template on a phone" width="22%">
</p>

## Features

### CRUD

- **Create** items with a form that checks for missing fields, prices of 0 and duplicate SKUs
- **Read** items in a table with prices in pesos (₱)
- **Update** items in the same form, or change the quantity quickly with **Stock in / Stock out**
- **Delete** one item or **many at once** with checkboxes, with a confirm step that lists what will be deleted

### Finding items

- **Search** by name or SKU as you type
- **Filter** by category, and a **Low stock** toggle (5 or less)
- **Sort** by clicking a column header, ascending or descending
- **Pagination** with 5, 10 or 20 rows per page
- Search, filters, sort and page are **kept in the URL**, so a refresh or a shared link opens the same view

### Data

- **Saved in the browser** (`localStorage`), so the data stays after a refresh
- **Export CSV** of what the table shows, and **Import CSV** with a report of skipped rows

### UI

- **Toast messages** after every action (added, updated, deleted, exported...)
- **Tooltips** on buttons and helper text in the forms
- Zebra rows and a **sticky table header**
- **Responsive** on phones and tablets
- **Accessible**: keyboard friendly, screen reader labels, `aria-sort`, live result count

## Built with

- HTML and JavaScript (ES modules, no framework)
- [Tailwind CSS v4](https://tailwindcss.com/) + [daisyUI v5](https://daisyui.com/)
- [Lucide](https://lucide.dev/) icons
- [Vite](https://vite.dev/) for the dev server and build

## Quick start

You need [Node.js](https://nodejs.org/) installed.

```bash
git clone https://github.com/kimcatalan12/crud-app.git
cd crud-app/v1-vanilla
npm install
npm run dev
```

Then open the link Vite shows (usually <http://localhost:5173>).

| Command | What it does |
| --- | --- |
| `npm run dev` | starts the dev server, the page reloads when you save a file |
| `npm run build` | makes the final files in `dist/`, ready to upload |
| `npm run preview` | shows the `dist/` build locally, to check it before uploading |

## Project structure

```text
v1-vanilla/
├── index.html          the page: header, toolbar, table, footer, modals
├── vite.config.js      Vite + Tailwind setup
└── src/
    ├── main.js         starts the app, the Product class
    ├── storage.js      sample data, categories, save / load (localStorage)
    ├── table.js        table rows, search, filters, sort, pagination, URL, delete
    ├── form.js         Add / Edit form and its checks
    ├── stock.js        Stock in / Stock out modal
    ├── import.js       Import CSV
    ├── export.js       Export CSV
    ├── toast.js        toast messages
    ├── icons.js        Lucide icons used on the page
    ├── input.css       Tailwind, daisyUI and custom styles
    └── utils/
        └── escapeHTML.js   makes typed text safe to show in HTML
```

## Make it your own

### Quick changes

| What | Where |
| --- | --- |
| App title | `<title>` and `<h1>` in `index.html` |
| Sample data (shown the first time) | `defaultProducts` in `src/storage.js` |
| Categories | `categories` in `src/storage.js` (the form, filter and CSV import all use it) |
| Low stock limit (default 5) | `lowStockLimit` in `src/table.js`, and the "5" in the Low stock tooltip in `index.html` |
| Rows per page options | the `js-rows-select` options in `index.html` |
| Currency (default ₱ PHP) | `formatPrice()` in `src/main.js`, and the ₱ in the Price input in `index.html` |
| Saved data name | the `"products"` key in `src/storage.js` |
| Colors | daisyUI theme, see [Theme](#theme) below |

> After changing the sample data or categories, clear the old saved data: in the browser console run `localStorage.removeItem("products")`, then refresh.

### Add or rename a field

A field (ex: `supplier`) shows up in several places. Change each one:

1. `src/main.js`: add it to the `Product` class and its `constructor`
2. `src/storage.js`: add it to each item in `defaultProducts`
3. `index.html`: add an input to the Add / Edit form, and a `<th>` to the table header
4. `src/form.js`: fill it in `openEditForm()` and read it in the form's `submit` listener
5. `src/table.js`: add a `<td>` in `renderProductsTable()` (use `escapeHTML()` for text). To make it sortable, add it to `sortableColumns` and give its header a `js-sort-button`
6. `src/export.js` and `src/import.js`: add the column to the CSV header and rows

## Theme

The template is **always light**, even when the computer is in dark mode, so it matches the app you put it in.

- The colors come from daisyUI theme colors (`primary`, `base-100`, `base-200`...), so changing the theme changes the whole page.
- The dark theme is still included. Turn it on with `<html data-theme="dark">`.
- To use other daisyUI themes, change the `themes:` line in `src/input.css`. See [daisyUI themes](https://daisyui.com/docs/themes/).

## Putting it in your web app

- **As a page:** run `npm run build` and copy the `dist/` folder to your server.
- **Hosting in a sub-folder** (ex: GitHub Pages at `/crud-app/`): set `base: "/crud-app/"` in `vite.config.js` before building.
- **Real backend:** the data is only in this browser. To share it between users, replace `saveToStorage()` and the loading code in `src/storage.js` with calls to your API (`fetch`). The rest of the app works with `productList` and doesn't need to change.

## CSV format

Import and Export use the same columns, with this first line:

```csv
Name,SKU,Category,Price,Qty
"Mechanical Keyboard","KB-001","Electronics",2500,12
```

- Category must be one of the `categories` in `src/storage.js`
- Price at least 0.01, Qty a whole number 0 or more
- Rows with a SKU that already exists are skipped, and the import report says why

## Roadmap

- v2 with PHP and MySQL (`v2-php-mysql/`)
