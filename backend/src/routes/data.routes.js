const router = require("express").Router();
const { getState, save, names } = require("../controllers/data.controller");

const auth = require("../controllers/auth.controller");
const posts = require("../controllers/posts.controller");

router.post("/signup", auth.signup);
router.post("/login", auth.login);
router.use(auth.requireUser);
// everything below needs a login
router.post("/logout", auth.logout);
router.route("/me").get(auth.me).put(auth.updateMe).delete(auth.deactivate);
router.get("/users", auth.requireAdmin, auth.listUsers);
router.delete("/users/:id", auth.requireAdmin, auth.removeUser);
router.route("/posts").get(posts.list).post(posts.create);
router.delete("/posts/:id", posts.remove);
router.get("/state", getState);
names.forEach((name) => router.put(`/${name}`, save(name)));

module.exports = router;
