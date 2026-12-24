const productModel = require("../models/productModel");
const transporter = require("../config/mailer");

// Small helper: an error that Express will send back with status 400.
function badRequest(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

// @Route  POST /api/order   (logged-in users)
// body: { items: [{ id, quantity }], delivery: "name, phone, address" }
// The cart is sent as ids + quantities only. Prices come from the DATABASE,
// so a customer can never change a price by editing the request.
async function placeOrder(req, res) {
  const { items, delivery } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    throw badRequest("Your cart is empty.");
  }
  if (!delivery || !delivery.trim()) {
    throw badRequest("Please enter your delivery details.");
  }
  if (delivery.length > 500) {
    throw badRequest("Delivery details must be 500 characters or less.");
  }

  const lines = [];
  let total = 0;

  for (const item of items) {
    const id = parseInt(item.id, 10);
    const quantity = parseInt(item.quantity, 10);
    if (Number.isNaN(id) || Number.isNaN(quantity) || quantity < 1) {
      throw badRequest("Each item needs a valid id and a quantity of 1 or more.");
    }

    const product = await productModel.getById(id);
    if (!product) {
      throw badRequest("A product in your cart no longer exists.");
    }
    if (!product.available || product.quantity < quantity) {
      throw badRequest(`Not enough stock for ${product.name}.`);
    }

    const price = Number(product.price);
    const lineTotal = price * quantity;
    total += lineTotal;
    lines.push(`${quantity} x ${product.name} (${product.brand}) - GMD ${price.toFixed(2)} each = GMD ${lineTotal.toFixed(2)}`);
  }

  // Plain text (not HTML) so nothing a customer types can change how the email looks.
  const text = [
    `New order from: ${req.user.username}`,
    "",
    "Items:",
    ...lines,
    "",
    `Total: GMD ${total.toFixed(2)}`,
    "",
    "Delivery details:",
    delivery.trim(),
  ].join("\n");

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.ORDER_EMAIL,
      subject: `New order from ${req.user.username}`,
      text,
    });
  } catch (err) {
    console.error(err); // the real reason shows in your terminal
    const e = new Error("Could not send the order email. Please try again later.");
    e.status = 500;
    throw e;
  }

  res.status(201).json({ message: "Order sent!", total });
}

module.exports = { placeOrder };
