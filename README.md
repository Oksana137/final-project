# Tech Shop

Tech Shop is a full-stack electronics storefront. Shoppers can browse the catalog by category, search product names and descriptions, and keep a cart across page reloads. A demo account lets shoppers place orders and revisit their order history, including the items and quantities in each order.

![Tech Shop desktop catalog with category filters, search and product cards](docs/screenshots/catalog.png)

## How it works

| Layer | Technologies | Role |
| --- | --- | --- |
| Frontend | React, Vite, React Router | Catalog, category routes, search in the URL, cart and order history |
| UI and client state | Tailwind CSS, daisyUI, React Context, `localStorage` | Responsive layouts, shared cart counts and persistence across reloads |
| API and authentication | Node.js, Express, JSON Web Tokens, bcrypt | REST endpoints for the catalog, account registration, sign-in and orders |
| Data | PostgreSQL, Sequelize | Relates products to categories and users to orders. The order–product join table stores quantities. |

## Run locally

Prerequisites are Node.js 20 with npm, OpenSSL, and a running PostgreSQL server with `createdb` on your `PATH`. The steps below were verified with Node.js 20.20.2 and PostgreSQL 15.8. Use a PostgreSQL role that can create a database, or have an empty `tech_shop` database ready. The example connection uses your local PostgreSQL role on port `5432`. If your server requires a username or password, put them in `PG_URI` in `backend/.env`.

### 1. Get the code and create the database

```sh
git clone https://github.com/Oksana137/final-project.git
cd final-project
createdb -h localhost -p 5432 tech_shop
```

### 2. Install and start the API

From the project root:

```sh
cd backend
npm ci
cp .env.example .env
printf '\nJWT_SECRET=%s\n' "$(openssl rand -hex 32)" >> .env
npm run seed
npm start
```

The seed command creates the schema and adds nine products across five categories. Running it again skips matching catalog entries. The API listens at `http://localhost:3001`.

### 3. Install and start the storefront

In a second terminal, from the project root:

```sh
cd frontend
npm ci
cp .env.example .env
npm run dev -- --port 5174 --strictPort
```

Open [http://localhost:5174](http://localhost:5174). To confirm that the API has catalog data, open [http://localhost:3001/products](http://localhost:3001/products) and look for the product list.

### 4. Try the shopping flow

1. Pick **Smartphones**, then search for `Galaxy`. Clear the search to see both phones again.
2. Add a product to the cart and increase its quantity. Open the cart and reload the page to check that the items, quantities and total persist.
3. Open **Orders** from the header. On the sign-in page, choose **Sign up**, create a demo account with an email such as `shopper@example.test`, then sign in with your new password. The password must have at least eight characters.
4. Return to the cart and click **Place order**. Expand the new order to see its items and quantities, then reopen the cart to check that it is empty.

### Build and preview

Stop Vite with `Ctrl+C` and leave the API running. From `frontend/`:

```sh
npm run build
npm run preview -- --port 5174 --strictPort
```

Open [http://localhost:5174](http://localhost:5174) again to preview the production build.

## Screenshots

### Cart

![Cart with two products, quantity controls and the order total](docs/screenshots/cart.png)

### Order history

![Order history showing an expanded order with product quantities and totals](docs/screenshots/orders.png)

### Mobile catalog

<img src="docs/screenshots/catalog-mobile.png" alt="Mobile catalog with search, horizontally scrollable category tabs and product cards" width="390">
