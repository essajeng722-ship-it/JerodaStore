// Builds the Express app: middleware first, then routes, then error handlers.
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());          // lets your front end (another port) call this API
app.use(express.json());  // lets us read JSON request bodies

app.use("/api/auth", authRoutes);
app.use("/api", productRoutes);
app.use("/api", orderRoutes);

app.use(notFound);        // must come AFTER all routes
app.use(errorHandler);    // must come LAST

module.exports = app;
