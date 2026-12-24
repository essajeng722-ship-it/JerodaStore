const express = require("express");
const controller = require("../controllers/orderController");
const { requireLogin } = require("../middleware/auth");

const router = express.Router();

// Any logged-in user can place an order
router.post("/order", requireLogin, controller.placeOrder);

module.exports = router;
