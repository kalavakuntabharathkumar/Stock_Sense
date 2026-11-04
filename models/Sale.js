const mongoose = require("mongoose");
module.exports = mongoose.model("Sale", new mongoose.Schema({
  invoiceNo: { type: String, unique: true },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" }, name: String, quantity: Number, unitPrice: Number, lineTotal: Number }],
  subtotal: Number, total: Number, paymentMethod: { type: String, enum: ["Cash", "UPI", "Card"], default: "Cash" },
  soldAt: { type: Date, default: Date.now }, createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true }));
