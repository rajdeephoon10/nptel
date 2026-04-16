const express = require("express");
const assignments = require("./questions");

const app = express();
const PORT = process.env.PORT || 5050;
const HOST = process.env.HOST || "0.0.0.0";

app.use(express.json());

app.get("/api/assignments", (req, res) => {
  res.json(assignments);
});

app.listen(PORT, HOST, () => {
  console.log(`NPTEL manual MCQ backend running at http://${HOST}:${PORT}`);
});
