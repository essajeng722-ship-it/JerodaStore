// Controllers hold the logic for each endpoint:
// read the request -> call the model -> send a response.
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

//@Route POST /api/auth/register   body: { username, password }
//@desc  Anyone can register, but they always become a normal "user" (never admin).
async function register(req, res) {
  const { username, password } = req.body;

  if (!username || username.length < 3) {
    return res.status(400).json({ error: "Username must be at least 3 characters." });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }

  const existing = await userModel.findByUsername(username);
  if (existing) {
    return res.status(409).json({ error: "That username is already taken." });
  }

  // Never store the real password. bcrypt turns it into a one-way "hash".
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await userModel.createUser(username, passwordHash, "user");

  res.status(201).json(user);
}

// POST /api/auth/login   body: { username, password }
// Returns a token. The client sends that token with every later request.
async function login(req, res) {
  const { username, password } = req.body;

  const user = await userModel.findByUsername(username || "");
  // Same message for "no such user" and "wrong password" so attackers learn nothing.
  const passwordOk = user && (await bcrypt.compare(password || "", user.password_hash));

  if (!passwordOk) {
    return res.status(401).json({ error: "Wrong username or password." });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );

  res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
}

module.exports = { register, login };
