const app = require("./app");
const PORT = process.env.PORT || 3000;
// Local only: the API has no login.
app.listen(PORT, "127.0.0.1", () =>
  console.log(`Backend running at http://localhost:${PORT}`),
);
