# JerodaStore
A simple full-stack online shop.

- **Customers** create an account, log in, search products, add them to a cart and place an order.
  The order is emailed to the shop owner.
- **Admins** log in, then add, edit and delete products.

**Live demo:** 
**Team:** Essa Jeng and Mamadou Alieu Jallow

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




