const express = require("express");
const fs = require("fs");
const path = require("path");
const bodyParser = require("body-parser");

const app = express();
app.use(express.static("public")); // serve index.html
app.use(bodyParser.json({ limit: "10mb" })); // for JSON and base64 images

let buttonPressed = false;
let lastResult = null;

// API: frontend sets capture request
app.get("/request-capture", (req, res) => {
  buttonPressed = true;
  res.json({ status: "requested" });
});

// API: python polls for button state
app.get("/check-capture", (req, res) => {
  res.json({ capture: buttonPressed });
  buttonPressed = false; // reset
});

// API: python sends screenshot + text back
app.post("/upload-result", (req, res) => {
  const { text, image } = req.body;
  const filename = `screenshot_${Date.now()}.png`;
  const filePath = path.join(__dirname, "public", filename);

  // save base64 image
  const base64Data = image.replace(/^data:image\/png;base64,/, "");
  fs.writeFileSync(filePath, base64Data, "base64");

  lastResult = { text, image: filename };
  res.json({ status: "saved" });
});

// API: frontend fetches last result
app.get("/result", (req, res) => {
  if (lastResult) {
    res.json(lastResult);
    lastResult=null
  } else {
    res.json({ text: "", image: "" });
  }
});

app.listen(3000,"10.202.99.39", () => console.log("Node server running at http://localhost:3000"));
