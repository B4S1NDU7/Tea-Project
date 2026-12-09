# Ceylon Crown Tea

A frontend-only tea shop built with React and Vite. It includes a public catalog, guest and customer checkout, local customer accounts, inventory tools, and an admin order dashboard.

## Run locally

Requirements: Node.js 20+.

```sh
npm install
npm run dev
```

The storefront runs at the Vite URL printed in the terminal. Build it with `npm run build`.

## Browser-local data

Products, accounts, carts, and orders are stored in IndexedDB in the current browser. The first visit adds a starter catalog of up to seven teas: Nuwara Eliya Pekoe, Uva Highlands OP, Dimbula Breakfast Blend, Kandy Mid-Grown BOP, Ruhuna Low-Grown OP, Ceylon Green Tea, and Ceylon Earl Grey. Each starter tea has its own locally generated package illustration, and the admin can edit or remove the products.

No backend, remote database, API URL, or server is used. Data is not shared with other browsers or devices; an administrator can only review orders placed in that same browser. Clearing browser site data removes the local shop data.

The default local administrator login is `admin@gmail.com` with password `admin12345`; it is created automatically in each browser. These credentials are included in the public frontend source, so anyone can sign in as an administrator. This is only suitable for a local demo and must not be used for sensitive access. Customer accounts can be registered from the same sign-in dialog.

Existing backend products, accounts, and orders are not imported. Each browser gets its own starter catalog and local data.

## Deploy

The repository includes Vercel settings to install dependencies from `frontend`, build the Vite app, and publish `frontend/dist`. Import the repository into Vercel and deploy; no backend or environment variables are required. Each browser gets its own products, accounts, and orders, so this does not provide a shared shop or centrally managed admin order list.

Product images can be selected from the device as JPEG, PNG, or WebP files up to 5 MB. They are stored in the browser's IndexedDB along with the local product data.
