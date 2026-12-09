# Ceylon Crown Tea

A full-stack Ceylon Crown tea storefront with customer accounts, a role-based admin area, inventory management, cash-on-delivery checkout, and order processing.

## What is included

- One sign-in screen for customers and administrators. Customer registration is public; the initial administrator is created with an interactive CLI command and cannot self-register.
- Public product catalog with search and category filters, packet details, and live inventory.
- Persistent multi-item cart, quantity controls, address capture, cash-on-delivery checkout for guests or signed-in customers, and customer order history.
- Admin dashboard, product create/edit/delete with device image uploads, stock tracking, customer account removal, and pending-order accept/cancel actions.
- Express API with MongoDB/Mongoose, hashed passwords, JWT sessions, role checks, input validation, and request security middleware.

## Run locally

Requirements: Node.js 20+ and a MongoDB database (local or MongoDB Atlas).

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`. Keep the actual URI and secrets only in this ignored `.env` file. `DNS_SERVERS` is optional; set it when the system's DNS resolver cannot resolve MongoDB Atlas SRV records.
2. Copy `frontend/.env.example` to `frontend/.env` if the API is not at `http://localhost:5000/api`.
3. Install dependencies from the project root:

   ```sh
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```

4. Create the permanent admin account in MongoDB:

   ```sh
   npm run create-admin --prefix backend
   ```

   Enter the admin name and login email when prompted. Choose a password of at least 8 characters. The password prompt is hidden; the password is hashed before it is saved to MongoDB. Only one admin account can be created with this command.
5. From the project root, start the app:

   ```sh
   npm run dev
   ```

6. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Browse and order as a guest, create an account to keep an order history, or sign in to the admin panel using the email and password entered during admin setup.

The backend listens on port 5000 by default. `GET /api/health` is available for service health checks. Prices are displayed in Sri Lankan rupees (LKR) in `frontend/src/App.jsx`.
Product images can be selected from the device as JPEG, PNG, or WebP files up to 5 MB; they are stored with their products in MongoDB.

## Deploy

This repository is deployable, but a public URL requires your own hosting and MongoDB accounts; the application cannot be published without access to those accounts.

- **MongoDB Atlas:** create a database and provide its connection string as `MONGODB_URI`. Restrict database network access to your backend host when possible.
- **Backend:** deploy `backend` as a Node web service with `npm install` / `npm start`. Configure `MONGODB_URI`, a unique random `JWT_SECRET`, `CLIENT_URL` (the deployed frontend origin), and `PORT` if required by the host. Run `npm run create-admin` once in an interactive terminal connected to the production database to create the admin account.
- **Frontend:** deploy `frontend` as a static Vite site with `npm install` / `npm run build`, publish `dist`, and set `VITE_API_URL` to the deployed backend's `/api` URL. Configure SPA fallback/rewrite to `index.html` on the static host.
- Use HTTPS for both services and keep all secrets in the hosting provider's environment settings, never in the frontend.

## API outline

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Public `GET /api/products`; admin-only `POST`, `PATCH /:id`, `DELETE /:id`
- Guest or customer `POST /api/orders` (guests provide name, phone, and delivery address; email is optional); customer `GET /api/orders/mine`
- Admin `GET /api/orders`, `PATCH /api/orders/:id/status`
- Admin `GET /api/admin/overview`, `GET /api/admin/users`, `DELETE /api/admin/users/:id`

Order statuses progress from pending to accepted or cancelled. Checkout reserves stock for every item in the cart; if an item is unavailable, the order is rejected and previous reservations are released. Cancelling a pending order restores its reserved inventory.
