# Tech Shop

Tech Shop is an online shop for electronics. The demo catalog includes 60 products across five categories, with 12 products per page. You can search by name or description, open a product page to see its specifications, and add items to your cart. Create an account to place an order and see your past orders.

![First page of the Tech Shop desktop catalog with search, category filters, and product cards](docs/screenshots/catalog.png)

## How it works

- React, React Router, and Vite for the shop pages and navigation.
- Tailwind CSS and daisyUI for the layout and styles.
- React Context and `localStorage` for sharing the cart between pages and keeping it after a reload.
- Node.js and Express for the API. Sign-in uses JWT, and bcrypt hashes passwords.
- PostgreSQL and Sequelize for products, categories, accounts, and orders.

## Run locally

You need Node.js 20 with npm and a running PostgreSQL server. These steps were checked on macOS with Node.js 20.20.2 and PostgreSQL 15.8.

### 1. Get the code and create the database

```sh
git clone https://github.com/Oksana137/final-project.git
cd final-project
createdb -h localhost tech_shop
```

### 2. Start the backend

From the project root:

```sh
cd backend
npm ci
cp .env.example .env
```

The example `.env` is ready for a local demo. If PostgreSQL asks for a username or password, update `PG_URI` in `backend/.env` with your database login.

```sh
npm run seed
npm start
```

`npm run seed` creates the demo catalog with product specifications.

### 3. Start the frontend

In a second terminal, from the project root:

```sh
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Open the local link printed in the terminal. You should see the catalog at `http://localhost:5173` when Vite uses its default port. If you change the ports, set `VITE_API_URL` in `frontend/.env` to the backend URL and `FRONTEND_URI` in `backend/.env` to the frontend URL, then restart both servers.

### 4. Try the shop

1. Open **All Products**, scroll below the cards, and use the numbers or arrows to browse the catalog. The current page is highlighted.
2. Pick **Smartphones**, then search for `Galaxy`. Clear the search to see all smartphones again.
3. Click a product photo or name to open its detail page. Check the specifications, select a quantity, and add it to the cart. Open the cart and reload the page to check that the items, quantities, and total persist.
4. Open **Orders** from the header. On the sign-in page, choose **Sign up**, create a demo account with an email such as `shopper@example.test`, then sign in with your new password. The password must have at least eight characters.
5. Return to the cart and click **Place order**. Expand the new order to see its items and quantities, then reopen the cart to check that it is empty.

### Administrator access

New accounts get the `user` role. Customers can place orders and read their own orders. Administrators can manage users, write catalog data, and view, update, or delete orders by ID. Anyone can browse the catalog.

To grant administrator access, register an account and run this command from the `backend` folder with that account's email:

```sh
npm run admin:grant -- admin@example.test
```

The API checks the role from the database for protected requests.

### Build the frontend

From the `frontend` folder, run this command:

```sh
npm run build
```

## Screenshots

### Catalog pagination

![Second page of the catalog with the active page number and the previous and next arrows below the product grid](docs/screenshots/catalog-pagination.png)

### Cart

![Cart with two products, quantity controls and the order total](docs/screenshots/cart.png)

### Order history

![Order history showing an expanded order with product quantities and totals](docs/screenshots/orders.png)

### Mobile catalog

<img src="docs/screenshots/catalog-mobile.png" alt="Mobile catalog with search, horizontally scrollable category tabs and product cards" width="390">
