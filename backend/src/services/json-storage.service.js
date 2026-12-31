const fs = require("fs/promises");
const path = require("path");
const DIR = process.env.DATA_DIR || path.join(__dirname, "../../data");

async function readJsonFile(name) {
  try {
    return JSON.parse(await fs.readFile(path.join(DIR, name), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

// Write to a temporary file first so a crash cannot leave half a file.
async function writeJsonFile(name, data) {
  const file = path.join(DIR, name);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(`${file}.tmp`, JSON.stringify(data, null, 2));
  await fs.rename(`${file}.tmp`, file);
}

module.exports = { readJsonFile, writeJsonFile, DIR };
