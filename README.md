# JerodaStore
A simple full-stack online shop.

- **Customers** create an account, log in, search products, add them to a cart and place an order.
  The order is emailed to the shop owner.
- **Admins** log in, then add, edit and delete products.

**Live demo: https://jerodastore.netlify.app
**Team:** Essa Jeng and Mamadou Alieu Jallow

## Contents
1. [Tech stack](#tech-stack)
2. [Project structure](#project-structure)
3. [Setup](#setup)
4. [The .env file](#the-env-file)
5. [Roles: who can do what](#roles-who-can-do-what)
6. [API endpoints](#api-endpoints)
7. [How the frontend works](#how-the-frontend-works)
8. [Testing with Postman](#testing-with-postman)
9. [Security](#security)
10. [Deployment](#deployment)
11. [Troubleshooting](#troubleshooting)


## Tech stack

| Part | Tools |
|------|-------|
| Backend | Node.js 20+, Express 5, PostgreSQL (`pg`), bcrypt (`bcryptjs`), JWT, Multer, Nodemailer, dotenv |
| Frontend | HTML5, CSS3 (own styles + normalize.css), vanilla JavaScript with ES modules, Fetch API |

## Project structure

```
jeroda-store/
├── README.md
├── .gitignore
├── .env
├── backend/
│   ├── package.json
│   └── src/
│       ├── server.js           starts the server (loads .env, creates tables, listens)
│       ├── app.js              sets up middleware and connects the routes
│       ├── config/
│       │   ├── db.js           PostgreSQL connection
│       │   ├── initDb.js       creates the tables and the first admin
│       │   └── mailer.js       Gmail email sender
│       ├── routes/             URL -> controller (auth, product, order)
│       ├── controllers/        logic of each endpoint
│       ├── models/             SQL queries (user, product)
│       └── middleware/
│           ├── auth.js         requireLogin and requireAdmin
│           └── errorHandler.js 404 handler and error handler
└── frontend/
    ├── index.html              the one page: login, shop, cart, product form
    ├── assets/image/           logo
    ├── css/
    │   ├── base.css            colors, fonts, the .hidden class
    │   ├── layout.css          page and header layout
    │   ├── components.css      buttons, cards, form, login box, cart
    │   └── responsive.css      media queries for tablets and phones
    └── js/
        ├── main.js             starting point: connects the buttons
        ├── dom.js              references to HTML elements
        ├── api.js              every call to the backend + token helpers
        ├── auth.js             login, create account, logout
        ├── products.js         loads, searches and draws product cards
        ├── cart.js             the cart and sending the order
        ├── form.js             the add/edit product form (admin)
        ├── validation.js       checks the product form before saving
        └── UI.js               status messages and error highlighting

## Setup

### 1. Database

The server creates the tables by itself.

### 2. Backend
npm install
```
npm start
```

### 3. Frontend
 (right-click `index.html` >
**Open with Live Server**). 

## The .env file

| Name | What it is | Example |
|------|------------|---------|
| `PORT` | Port the server listens on (must match `API_BASE`) | `8080` |
| `DB_HOST` | Where PostgreSQL runs | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Name of your database | `E-Commerce` |
| `DB_USER` | PostgreSQL user | `postgres` |
| `DB_PASSWORD` | PostgreSQL password | your own password |
| `JWT_SECRET` | Long random text that signs login tokens. Keep it secret. | 64 random characters |
| `ADMIN_USERNAME` | Username of the first admin | `admin` |
| `ADMIN_PASSWORD` | Password of the first admin (used only the first time) | `admin12345` |
| `EMAIL_USER` | Gmail account that **sends** the order email | `example@gmail.com` |
| `EMAIL_PASS` | Gmail **App Password** (16 letters, no spaces), not the real password | `abcdefghijklmnop` |
| `ORDER_EMAIL` | Inbox that **receives** the orders | `example@gmail.com` |

Rules: write `NAME=value` with no spaces around `=` and no quotes, never put `#` inside a value,

Make a random `JWT_SECRET` with:
```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Getting the Gmail App Password**
1. Open your Google Account > Security and turn on **2-Step Verification**.
2. Search for **App passwords**, create one named "Jeroda Store", and copy the 16 letters.
3. Paste them after `EMAIL_PASS=`.

## Roles: who can do what

| Role | Can do |
|------|--------|
| Not logged in | Register, log in, see product images |
| Customer | View and search products, add to cart, place orders |
| Admin | View and search products, plus add, edit and delete products |

"Create account" always makes a customer. There is no way to become an admin from the website.
The first admin comes from `.env`. To promote someone, run this in pgAdmin and ask them to log in again:
```sql
UPDATE users SET role = 'admin' WHERE username = 'their_name';
```

## API endpoints

Protected requests need the header `Authorization: Bearer <token>` (the token comes from login).

| Method | URL | Who | Notes |
|--------|-----|-----|-------|
| POST | `/api/auth/register` | anyone | body: `{ "username", "password" }` (3+ and 6+ characters) |
| POST | `/api/auth/login` | anyone | returns `{ token, user }` |
| GET | `/api/product` | logged in | all products |
| GET | `/api/product/search?keyword=phone` | logged in | searches name, description, brand, category |
| GET | `/api/product/:id` | logged in | one product |
| GET | `/api/product/:id/image` | public | the image, so `<img>` tags work |
| POST | `/api/product` | admin | `multipart/form-data` |
| PUT | `/api/product/:id` | admin | `multipart/form-data` |
| DELETE | `/api/product/:id` | admin | |
| POST | `/api/order` | logged in | emails the order |

**Adding or editing a product** uses `multipart/form-data` with two parts: `product` (JSON text with
name, brand, description, price, category, quantity, releaseDate, available) and `image` (optional file).
Without an image, a new product is saved without one, and an edited product keeps its old image.

**Placing an order** takes:
```json
{ "items": [ { "id": 1, "quantity": 2 } ], "delivery": "Name, phone, address" }
```
The server reads prices from the database, checks stock, builds a plain-text email and sends it
from `EMAIL_USER` to `ORDER_EMAIL`. Stock is not reduced after an order.

## How the frontend works

1. **Login.** The page starts on the login box. After login the backend sends a token and the user's
   role. Both are saved in `localStorage`, so a refresh keeps you logged in.
2. **Every request** to a protected endpoint sends the token (see `api.js`). If the token has expired,
   the page returns to the login box.
3. **Roles change what you see.** Admins get **Add item**, **Edit** and **Delete**. Customers get
   **Add to cart** and a **Cart** button. The server checks the role too, so the buttons are only
   for convenience.
4. **Search** runs while you type (after a 300 ms pause). An empty box shows all products.
   **Escape** clears the box.
5. **Cart.** It is stored in `localStorage` and cleared on logout. A customer cannot add more than the
   stock. **Place order** needs delivery details. Only product ids and quantities are sent.
6. **Order email.** The backend emails the order to the shop owner, and the page shows "Order sent!".

`normalize.css` and Font Awesome load from a CDN, so the page needs internet access.

## Testing with Postman
1. `POST /api/auth/login` with the admin details and copy the `token`.
2. In the next request open **Authorization**, choose **Bearer Token** and paste the token.
3. Try `GET /api/product`. Then log in as a customer and try `POST /api/product`:
   you should get `403 Admins only.`

## Security
- Passwords are hashed with bcrypt and never stored as plain text.
- All SQL uses parameters (`$1`, `$2`...), which prevents SQL injection.
- The frontend writes server text with `textContent`, and order emails are plain text, which prevents XSS.
- Order prices come from the database, never from the browser.
- Admin routes are checked on the server, so hiding a button is not the only protection.
- Use HTTPS when deployed.

## Deployment
- **Backend** (Railway): add the `.env` values as environment variables and use a hosted
  PostgreSQL database.
- **Frontend** (Netlify): set `API_BASE` in `frontend/js/api.js` to the backend's HTTPS URL,
  then deploy the `frontend` folder (no build step).
  
## Troubleshooting

| Problem | Cause and fix |
|---------|---------------|
| `Missing JWT_SECRET in .env file.` | `.env` is missing, misnamed (`.env.txt`), or has no `JWT_SECRET` |
| `password authentication failed` | Wrong `DB_PASSWORD` or `DB_USER` |
| `database "..." does not exist` | `DB_NAME` does not match a database you created |
| `Invalid login: 535 Username and Password not accepted` | `EMAIL_PASS` is not a Gmail App Password |
| `Could not send the order email` | The real reason is printed in red in the backend terminal |
| `EADDRINUSE` | Port 8080 is used by another program. Stop it or change `PORT` |
| `duplicate key value violates unique constraint` | Products were added by hand in pgAdmin. Run: `SELECT setval(pg_get_serial_sequence('"Products"', 'id'), (SELECT MAX(id) FROM "Products"));` |
| "Could not reach the backend" on the login box | Backend not running, or `API_BASE` has the wrong port |
| Blank page or `import` errors in the console | Open the page with Live Server, not by double-clicking the file |
| Old behavior after editing a file | Hard refresh with Ctrl+F5 |
