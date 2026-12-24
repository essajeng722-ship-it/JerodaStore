const productModel = require("../models/productModel");

// The front end sends the product as a JSON string in a form field called "product"
// This helper turns that into a normal JavaScript object and checks it.
function readProduct(req) {
  let data = req.body.product;

  // The "product" part usually arrives as a small uploaded file
  const productPart = req.files && req.files.product && req.files.product[0];
  if (productPart) data = productPart.buffer.toString("utf8");
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch (err) {
      const e = new Error("The 'product' field is not valid JSON.");
      e.status = 400;
      throw e;
    }
  }
  data = data || req.body; // also accept plain form fields

  if (!data.name || !String(data.name).trim()) {
    const e = new Error("Product name is required.");
    e.status = 400;
    throw e;
  }

  const price = Number(data.price ?? 0);
  const quantity = parseInt(data.quantity ?? 0, 10);
  if (Number.isNaN(price) || price < 0 || Number.isNaN(quantity) || quantity < 0) {
    const e = new Error("Price and quantity must be numbers that are 0 or more.");
    e.status = 400;
    throw e;
  }

  return {
    name: String(data.name).trim(),
    description: data.description || "",
    brand: data.brand || "",
    price,
    category: data.category || "",
    releaseDate: data.releaseDate || null,
    available: data.available === undefined ? true : Boolean(data.available),
    quantity,
  };
}

//@Route The image is OPTIONAL: returns the uploaded image, or undefined if none was sent.
function readImage(req) {
  return req.files && req.files.image ? req.files.image[0] : undefined;
}

//@Route GET /api/product            (any logged-in user)
async function getProducts(req, res) {
  res.json(await productModel.getAll());
}

//@Route GET /api/product/search?keyword=phone   (any logged-in user)
async function searchProducts(req, res) {
  res.json(await productModel.search(req.query.keyword || ""));
}

//@Route GET /api/product/:id        (any logged-in user)
async function getProduct(req, res) {
  const product = await productModel.getById(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json(product);
}

//@Route GET /api/product/:id/image  (public, so <img src="..."> tags work)
async function getProductImage(req, res) {
  const image = await productModel.getImage(req.params.id);
  if (!image || !image.image_data) return res.status(404).end();
  res.set("Content-Type", image.image_type || "application/octet-stream");
  res.send(image.image_data);
}

//@Route POST /api/product           (admin only)
async function addProduct(req, res) {
  const product = readProduct(req);
  const saved = await productModel.create(product, readImage(req)); // no image = saved without one
  res.status(201).json(saved);
}

//@Route PUT /api/product/:id        (admin only)
async function updateProduct(req, res) {
  const product = readProduct(req);
  const updated = await productModel.update(req.params.id, product, readImage(req)); // no image = keep the old one
  if (!updated) return res.status(404).json({ error: "Product not found." });
  res.json(updated);
}

//@Route DELETE /api/product/:id     (admin only)
async function deleteProduct(req, res) {
  const deleted = await productModel.remove(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Product not found." });
  res.json({ message: "Deleted!" });
}

module.exports = {
  getProducts, searchProducts, getProduct, getProductImage,
  addProduct, updateProduct, deleteProduct,
};
