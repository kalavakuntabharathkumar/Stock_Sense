const nodemailer = require("nodemailer");
function transporter() {
  if (!process.env.MAIL_HOST || !process.env.MAIL_USER) return null;
  return nodemailer.createTransport({ host: process.env.MAIL_HOST, port: Number(process.env.MAIL_PORT || 587), secure: Number(process.env.MAIL_PORT) === 465, auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS } });
}
exports.sendDailySummary = async summary => {
  const tx = transporter();
  if (!tx || !process.env.OWNER_EMAIL) return { skipped: true };
  return tx.sendMail({ from: process.env.MAIL_FROM, to: process.env.OWNER_EMAIL, subject: `StockSense daily summary – ${summary.date}`, text: `Sales: ${summary.salesCount}\nRevenue: ${summary.revenue.toFixed(2)}\nLow-stock items: ${summary.lowStock.length}\n${summary.lowStock.map(p => `${p.name}: ${p.stock}`).join("\n")}` });
};
