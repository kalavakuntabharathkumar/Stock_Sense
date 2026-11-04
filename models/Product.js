const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  sku: { type: String, unique: true, sparse: true },
  category: { type: String, default: "General" },
  price: { type: Number, min: 0, required: true },
  cost: { type: Number, min: 0, default: 0 },
  stock: { type: Number, min: 0, default: 0 },
  lowStockAt: { type: Number, min: 0, default: 5 }
}, { timestamps: true });
schema.index({ name: "text", sku: "text" });
module.exports = mongoose.model("Product", schema);
