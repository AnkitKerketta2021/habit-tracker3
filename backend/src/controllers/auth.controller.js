const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const {
  readJsonFile,
  writeJsonFile,
  DIR,
} = require("../services/json-storage.service");

const sessions = new Map(); // token -> user id; a server restart logs everyone out
const fields = ["name", "email", "age", "weight", "height", "image"];
const hash = (password, salt = crypto.randomBytes(16).toString("hex")) =>
  `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
const matches = (password, stored) =>
  crypto.timingSafeEqual(
    Buffer.from(hash(password, stored.split(":")[0])),
    Buffer.from(stored),
  );
const publicUser = (u) => ({
  id: u.id,
  username: u.username,
  role: u.role,
  ...Object.fromEntries(fields.map((k) => [k, u[k] ?? ""])),
});
const isImage = (v) =>
  v === "" || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
const fail = (res, code, message) =>
  res.status(code).json({ success: false, message });

async function loadUsers() {
  let users = await readJsonFile("users.json");
  if (users) return users;
  users = [
    {
      id: crypto.randomUUID(),
      username: "Ankit",
      name: "Ankit",
      role: "admin",
      active: true,
      password: hash("Ankit@123"),
    },
  ];
  // Hand data saved before logins existed to the admin.
  for (const file of ["trackers.json", "entries.json", "settings.json"]) {
    const data = await readJsonFile(file);
    if (data) await writeJsonFile(`${users[0].id}/${file}`, data);
  }
  await writeJsonFile("users.json", users);
  return users;
}

const start = (res, user) => {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, user.id);
  res.json({ success: true, data: { token, user: publicUser(user) } });
};

exports.signup = async (req, res) => {
  const { username = "", password = "", name = "", email = "" } = req.body;
  if (!username.trim() || password.length < 8)
    return fail(res, 400, "Enter a username and a password of 8+ characters");
  const users = await loadUsers();
  if (
    users.some(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase(),
    )
  )
    return fail(res, 409, "Username is taken");
  const user = {
    id: crypto.randomUUID(),
    username: username.trim(),
    name,
    email,
    role: "user",
    active: true,
    password: hash(password),
  };
  await writeJsonFile("users.json", [...users, user]);
  start(res, user);
};

exports.login = async (req, res) => {
  const { username = "", password = "" } = req.body;
  const user = (await loadUsers()).find(
    (u) => u.username.toLowerCase() === username.toLowerCase(),
  );
  if (!user?.active || !matches(password, user.password))
    return fail(res, 401, "Wrong username or password");
  start(res, user);
};

exports.requireUser = async (req, res, next) => {
  req.token = (req.headers.authorization || "").replace("Bearer ", "");
  req.user = (await loadUsers()).find(
    (u) => u.id === sessions.get(req.token) && u.active,
  );
  return req.user ? next() : fail(res, 401, "Please log in");
};
exports.requireAdmin = (req, res, next) =>
  req.user.role === "admin" ? next() : fail(res, 403, "Admins only");
exports.logout = (req, res) => {
  sessions.delete(req.token);
  res.json({ success: true });
};
exports.me = (req, res) =>
  res.json({ success: true, data: publicUser(req.user) });
exports.listUsers = async (req, res) =>
  res.json({ success: true, data: (await loadUsers()).map(publicUser) });

exports.updateMe = async (req, res) => {
  const users = await loadUsers();
  const user = users.find((u) => u.id === req.user.id);
  if (req.body.image && !isImage(req.body.image))
    return fail(res, 400, "Unsupported image");
  fields.forEach((k) => {
    if (req.body[k] !== undefined) user[k] = String(req.body[k]);
  });
  if (req.body.password?.length >= 8) user.password = hash(req.body.password);
  await writeJsonFile("users.json", users);
  res.json({ success: true, data: publicUser(user) });
};

exports.deactivate = async (req, res) => {
  if (req.user.role === "admin")
    return fail(res, 400, "The admin cannot be deactivated");
  const users = await loadUsers();
  users.find((u) => u.id === req.user.id).active = false;
  await writeJsonFile("users.json", users);
  res.json({ success: true });
};

exports.removeUser = async (req, res) => {
  const users = await loadUsers();
  const target = users.find((u) => u.id === req.params.id);
  if (!target || target.role === "admin")
    return fail(res, 400, "This user cannot be removed");
  await writeJsonFile(
    "users.json",
    users.filter((u) => u !== target),
  );
  const posts = (await readJsonFile("posts.json")) ?? [];
  await writeJsonFile(
    "posts.json",
    posts.filter((p) => p.userId !== target.id),
  );
  await fs.rm(path.join(DIR, target.id), { recursive: true, force: true });
  res.json({ success: true });
};
exports.isImage = isImage;
