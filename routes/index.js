const router = require("express").Router();
const bcrypt = require("bcryptjs");
const passport = require("passport");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const Product = require("../models/Product");
const Sale = require("../models/Sale");
const { ensureAuth } = require("../middleware/auth");
const { dailyReport } = require("../services/reports");
const { sendDailySummary } = require("../services/mailer");
router.get("/", (req,res) => res.redirect(req.isAuthenticated() ? "/dashboard" : "/login"));
router.get("/login", (req,res) => res.render("login"));
router.post("/login", passport.authenticate("local", { successRedirect: "/dashboard", failureRedirect: "/login", failureFlash: true }));
router.post("/logout", (req,res,next) => req.logout(err => err ? next(err) : res.redirect("/login")));
router.get("/setup", async (req,res) => {
  if (await User.countDocuments()) return res.status(403).send("Initial setup is already complete.");
  res.render("setup");
});
router.post("/setup", async (req,res) => {
  if (await User.countDocuments()) return res.status(403).send("Initial setup is already complete.");
  const { name, email, password, setupKey } = req.body;
  if (setupKey !== process.env.SESSION_SECRET || !name || !email || !password || password.length < 10) return res.status(400).send("Provide the correct setup key and a password of at least 10 characters.");
  await User.create({ name, email, passwordHash: await bcrypt.hash(password,12), role: "owner" });
  res.redirect("/login");
});
router.get("/dashboard", ensureAuth, async (req,res) => {
  const products = await Product.find().sort({ name: 1 }).lean();
  const report = await dailyReport();
  res.render("dashboard", { products, report });
});
router.get("/products/new", ensureAuth, (req,res) => res.render("product-form", { product: {} }));
router.post("/products", ensureAuth, body("name").trim().notEmpty(), body("price").isFloat({ min: 0 }), body("stock").isInt({ min: 0 }), async (req,res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) { req.flash("error", "Check the product name, price and stock."); return res.redirect("/products/new"); }
  try { const product = await Product.create({ ...req.body, price: Number(req.body.price), stock: Number(req.body.stock), lowStockAt: Number(req.body.lowStockAt || 5) }); req.flash("success", "Product added."); res.redirect("/dashboard"); }
  catch(e) { req.flash("error", e.code === 11000 ? "That SKU is already in use." : "Could not add product."); res.redirect("/products/new"); }
});
router.post("/products/:id/stock", ensureAuth, async (req,res) => {
  const amount = Number(req.body.stock);
  if (!Number.isInteger(amount) || amount < 0) return res.status(400).send("Stock must be a non-negative whole number.");
  const product = await Product.findByIdAndUpdate(req.params.id, { stock: amount }, { new: true });
  if (!product) return res.status(404).send("Product not found");
  if (product.stock <= product.lowStockAt) req.io.emit("low-stock", { id: product.id, name: product.name, stock: product.stock });
  res.redirect("/dashboard");
});
router.get("/billing", ensureAuth, async (req,res) => res.render("billing", { products: await Product.find().sort({name:1}).lean() }));
router.post("/sales", ensureAuth, async (req,res) => {
  try {
    const ids = Array.isArray(req.body.productId) ? req.body.productId : [req.body.productId];
    const quantities = Array.isArray(req.body.quantity) ? req.body.quantity : [req.body.quantity];
    const items = [];
    for (let i=0;i<ids.length;i++) {
      const qty = Number(quantities[i]);
      if (!Number.isInteger(qty) || qty <= 0) throw new Error("Quantities must be positive whole numbers.");
      const p = await Product.findById(ids[i]);
      if (!p || p.stock < qty) throw new Error("Product missing or insufficient stock.");
      items.push({ product: p._id, name: p.name, quantity: qty, unitPrice: p.price, lineTotal: p.price*qty });
    }
    if (!items.length) throw new Error("Add at least one item.");
    for (const item of items) await Product.updateOne({ _id: item.product, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } });
    const total = items.reduce((sum,x)=>sum+x.lineTotal,0);
    const sale = await Sale.create({ invoiceNo: `SS-${Date.now()}`, items, subtotal: total, total, paymentMethod: req.body.paymentMethod || "Cash", createdBy: req.user.id });
    for (const item of items) { const p = await Product.findById(item.product); if (p.stock <= p.lowStockAt) req.io.emit("low-stock", { id:p.id, name:p.name, stock:p.stock }); }
    req.flash("success", `Invoice ${sale.invoiceNo} created.`);
    res.redirect(`/invoices/${sale.id}`);
  } catch(e) { req.flash("error", e.message); res.redirect("/billing"); }
});
router.get("/invoices/:id", ensureAuth, async (req,res) => { const sale = await Sale.findById(req.params.id).lean(); if (!sale) return res.status(404).send("Invoice not found"); res.render("invoice", { sale }); });
router.get("/reports", ensureAuth, async (req,res) => res.render("reports", { report: await dailyReport() }));
router.post("/reports/email", ensureAuth, async (req,res) => { await sendDailySummary(await dailyReport()); req.flash("success", "Summary email sent (or skipped if mail settings are not configured)."); res.redirect("/reports"); });
module.exports = router;
