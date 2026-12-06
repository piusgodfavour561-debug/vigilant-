
const express = require("express");
const path = require("path");

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

app.post("/api/extract", async (req, res) => {
  try {
    const { url } = req.body;

    const parsed = new URL(url);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return res.status(400).json({ error: "Invalid URL" });
    }

    const response = await fetch(parsed.href, {
      signal: AbortSignal.timeout(15000),
      headers: { "User-Agent": "LINK2HTML/1.0" }
    });

    if (!response.ok) {
      return res.status(400).json({
        error: "Website returned " + response.status
      });
    }

    const html = await response.text();

    res.json({ html });
  } catch (error) {
    res.status(500).json({ error: "Could not extract website HTML" });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("LINK2HTML running on port " + PORT);
});
