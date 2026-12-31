const crypto = require("crypto");
const {
  readJsonFile,
  writeJsonFile,
} = require("../services/json-storage.service");
const { isImage } = require("./auth.controller");
const load = async () => (await readJsonFile("posts.json")) ?? [];

exports.list = async (req, res) =>
  res.json({ success: true, data: await load() });

exports.create = async (req, res) => {
  const { text = "", image = "" } = req.body;
  if (
    !text.trim() ||
    text.length > 2000 ||
    !isImage(image) ||
    image.length > 2.8e6
  )
    return res.status(400).json({
      success: false,
      message: "Add some text and at most one image under 2 MB",
    });
  const post = {
    id: crypto.randomUUID(),
    userId: req.user.id,
    author: req.user.name || req.user.username,
    text,
    image,
    createdAt: new Date().toISOString(),
  };
  await writeJsonFile("posts.json", [post, ...(await load())]);
  res.json({ success: true, data: post });
};

exports.remove = async (req, res) => {
  const posts = await load();
  const post = posts.find((p) => p.id === req.params.id);
  if (!post || (post.userId !== req.user.id && req.user.role !== "admin"))
    return res.status(403).json({ success: false, message: "Not allowed" });
  await writeJsonFile(
    "posts.json",
    posts.filter((p) => p !== post),
  );
  res.json({ success: true });
};
