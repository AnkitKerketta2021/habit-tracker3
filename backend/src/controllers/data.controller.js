const {
  readJsonFile,
  writeJsonFile,
} = require("../services/json-storage.service");

const isObject = (v) =>
  v !== null && typeof v === "object" && !Array.isArray(v);
const valid = {
  trackers: (v) => Array.isArray(v) && v.every((t) => t?.id && t.name),
  entries: (v) => isObject(v) && Object.values(v).every(Array.isArray),
  settings: isObject,
};
const names = Object.keys(valid);

async function getState(req, res) {
  const [trackers, entries, settings] = await Promise.all(
    names.map((k) => readJsonFile(`${req.user.id}/${k}.json`)),
  );
  res.json({ success: true, data: { trackers, entries, settings } });
}

const save = (name) => async (req, res) => {
  if (!valid[name](req.body))
    return res
      .status(400)
      .json({ success: false, message: `Invalid ${name}.` });
  await writeJsonFile(`${req.user.id}/${name}.json`, req.body);
  res.json({ success: true, data: true });
};

module.exports = { getState, save, names };
