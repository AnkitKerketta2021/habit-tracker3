const express = require("express");
const path = require("path");
const app = express();

app.use(express.json({ limit: "10mb" }));
app.use("/api", require("./routes/data.routes"));
app.use(express.static(path.join(__dirname, "../../dist")));

module.exports = app;
