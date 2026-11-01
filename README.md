# StockSense – Small Shop Inventory & Billing System

A server-rendered inventory and point-of-sale app for a small shop. It replaces notebook stock tracking with a product catalogue, sales invoices, daily aggregation reports, low-stock notifications, and optional owner email summaries.

## Features
- Passport Local authentication with MongoDB-backed sessions
- One-time initial owner setup at `/setup`
- Product catalogue, SKU uniqueness, stock adjustments
- Multi-item billing with invoice receipts and stock deduction
- MongoDB aggregation for daily sales totals
- Socket.io low-stock alerts and optional Nodemailer summary email
- Jest tests for core sales and inventory rules

## Run locally
1. Node.js 18+ and MongoDB are required.
2. `npm install`
3. Copy `.env.example` to `.env`; set a strong `SESSION_SECRET`.
4. Start with `npm run dev`.
5. Visit `http://localhost:3000/setup` once to create the owner. The setup key must equal `SESSION_SECRET`. After the first account is created, setup is disabled.

Configure `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM`, and `OWNER_EMAIL` to enable email summaries. Without mail settings, the email action safely skips sending.

## Deployment
Deploy the Node service to Railway with a MongoDB Atlas URI and environment variables. Use HTTPS in production and set secure session cookies behind the platform proxy. The app currently assumes a single shop and a single owner workflow; add staff invitation and audit logging before multi-tenant use.
