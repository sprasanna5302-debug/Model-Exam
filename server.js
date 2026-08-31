import "dotenv/config";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    imageUrl: { type: String, required: true, trim: true },
    available: { type: Boolean, default: true }
  },
  { timestamps: true, collection: "menu_items" }
);

const Item = mongoose.model("MenuItem", itemSchema);

app.get("/api/items", async (_req, res) => {
  const items = await Item.find().sort({ createdAt: -1 });
  res.json(items);
});

app.post("/api/items", async (req, res) => {
  const item = await Item.create(req.body);
  res.status(201).json(item);
});

app.put("/api/items/:id", async (req, res) => {
  const item = await Item.findByIdAndUpdate(req.params.id, req.body, { returnDocument: "after", runValidators: true });
  if (!item) return res.status(404).json({ message: "Menu item not found" });
  res.json(item);
});

app.delete("/api/items/:id", async (req, res) => {
  const item = await Item.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Menu item not found" });
  res.json({ message: "Menu item deleted" })
});

const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));
app.use((_req, res) => res.sendFile(path.join(distPath, "index.html")));

mongoose
  .connect(process.env.MONGODB_URI, { dbName: "crud_cafe_menu" })
  .then(() => app.listen(PORT, () => console.log(`Cafe Menu running on port ${PORT}`)))
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
