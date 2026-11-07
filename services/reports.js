const Sale = require("../models/Sale");
const Product = require("../models/Product");
exports.dailyReport = async (date = new Date()) => {
  const start = new Date(date); start.setHours(0,0,0,0);
  const end = new Date(start); end.setDate(end.getDate()+1);
  const [sales] = await Sale.aggregate([{ $match: { soldAt: { $gte: start, $lt: end } } }, { $group: { _id: null, salesCount: { $sum: 1 }, revenue: { $sum: "$total" } } }]);
  const lowStock = await Product.find({ $expr: { $lte: ["$stock", "$lowStockAt"] } }).sort({ stock: 1 }).lean();
  return { date: start.toLocaleDateString("en-IN"), salesCount: sales?.salesCount || 0, revenue: sales?.revenue || 0, lowStock };
};
