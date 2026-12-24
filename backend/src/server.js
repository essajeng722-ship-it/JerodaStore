// Start here: node src/server.js
require("dotenv").config(); // loads the values from the .env file
const app = require("./app");
const initDb = require("./config/initDb");

const PORT = process.env.PORT || 8080;

async function start() {
  if (!process.env.JWT_SECRET) {
    console.error("Missing JWT_SECRET in .env file.");
    process.exit(1);
  }
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.ORDER_EMAIL) {
    console.warn("Warning: EMAIL_USER, EMAIL_PASS or ORDER_EMAIL is missing in .env. Orders cannot be emailed.");
  }
  await initDb(); // create tables + first admin
  app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
}

start().catch((err) => {
  console.error("Could not start the server:", err.message);
  process.exit(1);
});
