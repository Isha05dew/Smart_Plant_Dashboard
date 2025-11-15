// backend/server.js
const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve dataset
app.get("/api/data", (req, res) => {
    try {
        const raw = fs.readFileSync(path.join(__dirname, "data", "plant_data.json"));
        const data = JSON.parse(raw);
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: "Failed to load data" });
    }
});

// Simple prediction API (rule-based). Accepts ?idx= (index of record) or ?moisture=
app.get("/api/predict", (req, res) => {
    try {
        const raw = fs.readFileSync(path.join(__dirname, "data", "plant_data.json"));
        const data = JSON.parse(raw);
        const { idx, moisture } = req.query;
        let moistureValue;
        if (moisture !== undefined) {
            moistureValue = parseFloat(moisture);
        } else if (idx !== undefined) {
            const i = Math.max(0, Math.min(data.length - 1, parseInt(idx)));
            moistureValue = data[i].soil_moisture;
        } else {
            moistureValue = data[data.length - 1].soil_moisture;
        }

        // simple rule: moisture < 30 => needs water (YES). You can replace with ML later.
        const THRESHOLD = 30;
        const needWater = moistureValue < THRESHOLD ? "YES" : "NO";
        res.json({ moisture: moistureValue, needWater, threshold: THRESHOLD });
    } catch (err) {
        res.status(500).json({ error: "Prediction failed" });
    }
});

app.listen(PORT, () => {
    console.log(`Backend server running at http://localhost:${PORT}`);
});
