const express = require("express");
const multer = require("multer");
const controller = require("../controllers/productController");
const { requireLogin, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// multer reads uploaded files. Memory storage keeps the image in RAM
// so we can save it straight into PostgreSQL. Limit: 10 MB.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

// The front end sends two parts: "product" (JSON) and "image" (optional file).
// Browsers send the JSON part with a filename too, so multer sees both as files.
const productForm = upload.fields([
  { name: "product", maxCount: 1 },
  { name: "image", maxCount: 1 },
]);

// Public: images can be shown in <img> tags without a token
router.get("/product/:id/image", controller.getProductImage);

// Any logged-in user (admin OR normal user) can read and search
router.get("/product", requireLogin, controller.getProducts);
router.get("/product/search", requireLogin, controller.searchProducts); // keep BEFORE "/product/:id"
router.get("/product/:id", requireLogin, controller.getProduct);

// Admins only: add, edit, delete
router.post("/product", requireLogin, requireAdmin, productForm, controller.addProduct);
router.put("/product/:id", requireLogin, requireAdmin, productForm, controller.updateProduct);
router.delete("/product/:id", requireLogin, requireAdmin, controller.deleteProduct);

module.exports = router;
