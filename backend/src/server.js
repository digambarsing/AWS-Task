import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bodyParser from "body-parser";
import puppeteer from "puppeteer";
import mongoose from "mongoose";

import { connectDB } from './config/db.js';

import authRoutes from './routes/auth.js';
import billingRoutes from './routes/billingRoutes.js';
import accountsInfoRoutes from './routes/accountsInfoRoutes.js';
import Orgbilling from './routes/Orgbilling.js';
import Dailyroutes from './routes/Dailyroutes.js';
import reportRoutes from "./routes/reportRoutes.js";
import accountRoutes from './routes/accountRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

/* ===================================================
   EXISTING MIDDLEWARE (UNCHANGED)
=================================================== */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(cors());

/* ===================================================
   CONNECT DB
=================================================== */
await connectDB();

/* ===================================================
   EXISTING ROUTES (UNCHANGED)
=================================================== */
app.use('/api/auth', authRoutes);
app.use('/api/account/billing', billingRoutes);
app.use("/api/accounts", accountRoutes);
app.use('/api/billing', Orgbilling);
app.use('/api', Dailyroutes);
app.use('/api', accountsInfoRoutes);
app.use("/api", reportRoutes);

/* ===================================================
   PDF REPORT SECTION ADDED
=================================================== */

const ReportSchema = new mongoose.Schema({}, { strict: false });
const Report = mongoose.models.reports || mongoose.model("reports", ReportSchema);

function money(v) {
  return Number(v || 0).toFixed(2);
}

function growth(current, previous) {
  if (!previous || previous == 0) return "0";
  return (((current - previous) / previous) * 100).toFixed(2);
}

/* ===================================================
   GENERATE PDF
=================================================== */
app.get("/api/generate-pdf", async (req, res) => {
  let browser;

  try {
    const { accountId, start, end } = req.query;

    if (!accountId) {
      return res.status(400).send("accountId required");
    }

    const data = await Report.findOne({ accountId });

    if (!data) {
      return res.status(404).send("Account not found");
    }

    browser = await puppeteer.launch({
      headless: "new",
      args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });

    const page = await browser.newPage();

    const rows = (data.services || [])
      .map(
        (s) => `
        <tr>
          <td>${s.name}</td>
          <td>$${money(s.cost)}</td>
        </tr>
      `
      )
      .join("");


      const html = `
<html>
<head>
<meta charset="UTF-8" />

<style>
*{
  box-sizing:border-box;
}

body{
  font-family:Arial, Helvetica, sans-serif;
  margin:0;
  padding:28px;
  color:#0f172a;
  background:#ffffff;
}

.cover{
  background:linear-gradient(135deg,#0f172a,#1e3a8a,#2563eb,#0ea5e9);
  color:#fff;
  padding:35px;
  border-radius:18px;
}

.cover h1{
  margin:0;
  font-size:34px;
}

.cover h2{
  margin:10px 0 0 0;
  font-size:22px;
  font-weight:400;
}

.cover p{
  margin-top:14px;
  font-size:14px;
  line-height:1.7;
}

.section{
  margin-top:28px;
}

.title{
  font-size:22px;
  color:#1d4ed8;
  font-weight:bold;
  margin-bottom:14px;
  border-bottom:2px solid #dbeafe;
  padding-bottom:8px;
}

.grid{
  display:grid;
  grid-template-columns:1fr 1fr 1fr;
  gap:15px;
}

.card{
  background:#f8fafc;
  border:1px solid #e2e8f0;
  border-radius:14px;
  padding:18px;
}

.card h4{
  margin:0;
  color:#64748b;
  font-size:13px;
}

.card p{
  margin:10px 0 0;
  font-size:26px;
  font-weight:bold;
}

table{
  width:100%;
  border-collapse:collapse;
}

th,td{
  border:1px solid #e2e8f0;
  padding:10px;
  text-align:left;
}

th{
  background:#eff6ff;
}

.chart-box{
  border:1px solid #e2e8f0;
  border-radius:14px;
  padding:18px;
}

.bars{
  display:flex;
  align-items:flex-end;
  gap:6px;
  height:190px;
}

.bar-wrap{
  width:22px;
  text-align:center;
}

.bar{
  width:18px;
  margin:auto;
  border-radius:5px 5px 0 0;
  background:linear-gradient(to top,#2563eb,#38bdf8);
}

.bar-wrap span{
  font-size:9px;
}

.pie-layout{
  display:grid;
  grid-template-columns:250px 1fr;
  gap:20px;
  align-items:center;
}

.legend{
  margin-bottom:8px;
  font-size:13px;
}

.dot{
  display:inline-block;
  width:12px;
  height:12px;
  border-radius:50%;
  margin-right:8px;
}

.contact{
  background:#f8fafc;
  border:1px solid #e2e8f0;
  border-radius:14px;
  padding:18px;
}

.footer{
  margin-top:35px;
  text-align:center;
  color:#64748b;
  font-size:12px;
  border-top:1px solid #e2e8f0;
  padding-top:12px;
}
</style>
</head>

<body>

<div class="cover">
  <h1>Meridian Solutions Pvt. Ltd.</h1>
  <h2>AWS Executive Consumption Report</h2>

  <p>
    Meridian Solutions is a trusted cloud transformation partner delivering
    AWS cost optimization, governance, migration and FinOps solutions for enterprises.
  </p>

  <p>
    <b>Client:</b> ${data.clientName}<br/>
    <b>Reporting Period:</b> ${start || "N/A"} to ${end || "N/A"}
  </p>
</div>


<div class="section">
  <div class="title">Executive Summary</div>

  <div class="grid">
    <div class="card">
      <h4>Total Spend</h4>
      <p>$${money(data.total)}</p>
    </div>

    <div class="card">
      <h4>Previous Spend</h4>
      <p>$${money(data.previousTotal)}</p>
    </div>

    <div class="card">
      <h4>Growth</h4>
      <p>${growth(data.total, data.previousTotal)}%</p>
    </div>
  </div>
</div>


<div class="section">
  <div class="title">Client Subscription Details</div>

  <table>
    <tr><th>Client Name</th><td>${data.clientName}</td></tr>
    <tr><th>Account ID</th><td>${data.accountId}</td></tr>
    <tr><th>Email</th><td>${data.email}</td></tr>
    <tr><th>Status</th><td>${data.status}</td></tr>
    <tr><th>Budget Enabled</th><td>${data.budgetEnabled}</td></tr>
  </table>
</div>


<div class="section">
  <div class="title">Daily Cost Trend</div>

  <div class="chart-box">
    <div class="bars">
      ${data.dailyCosts.map((v,i)=>`
        <div class="bar-wrap">
          <div class="bar" style="height:${(v / Math.max(...data.dailyCosts || [1])) * 160}px"></div>
          <span>${i+1}</span>
        </div>
      `).join("")}
    </div>
  </div>
</div>


<div class="section">
  <div class="title">Service Wise Cost Breakdown</div>

  <div class="chart-box pie-layout">

    <svg width="220" height="220" viewBox="0 0 220 220">
      ${
        (() => {
          let total = data.total || 1;
          let radius = 90;
          let center = 110;
          let cumulative = 0;

          const colors = [
            "#2563eb",
            "#06b6d4",
            "#16a34a",
            "#f59e0b",
            "#dc2626",
            "#7c3aed",
            "#0891b2"
          ];

          return data.services.map((item,index)=>{
            const value = item.cost / total;

            const startAngle = cumulative * 2 * Math.PI;
            cumulative += value;
            const endAngle = cumulative * 2 * Math.PI;

            const x1 = center + radius * Math.cos(startAngle);
            const y1 = center + radius * Math.sin(startAngle);

            const x2 = center + radius * Math.cos(endAngle);
            const y2 = center + radius * Math.sin(endAngle);

            const largeArc = value > 0.5 ? 1 : 0;

            return `
              <path d="
                M ${center} ${center}
                L ${x1} ${y1}
                A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}
                Z"
                fill="${colors[index % colors.length]}"
              />
            `;
          }).join("");
        })()
      }

      <circle cx="110" cy="110" r="42" fill="white"></circle>
      <text x="110" y="105" text-anchor="middle" font-size="14" font-weight="bold">$${money(data.total)}</text>
      <text x="110" y="124" text-anchor="middle" font-size="10">Total</text>
    </svg>

    <div>
      ${data.services.map((s,i)=>`
        <div class="legend">
          <span class="dot" style="background:${
            ["#2563eb","#06b6d4","#16a34a","#f59e0b","#dc2626","#7c3aed","#0891b2"][i%7]
          }"></span>
          ${s.name} - $${money(s.cost)}
        </div>
      `).join("")}
    </div>

  </div>

  <br/>

  <table>
    <tr>
      <th>Service</th>
      <th>Cost</th>
    </tr>

    ${rows}

    <tr>
      <th>Total</th>
      <th>$${money(data.total)}</th>
    </tr>
  </table>
</div>


<div class="section">
  <div class="title">Optimization Insights</div>

  <div class="contact">
    <p>• Review underutilized EC2 resources for rightsizing.</p>
    <p>• Enable Savings Plans / Reserved Instances for stable workloads.</p>
    <p>• Monitor storage lifecycle policies for S3 cost reduction.</p>
    <p>• Setup monthly budget alerts and anomaly detection.</p>
  </div>
</div>


<div class="section">
  <div class="title">Point Of Contact</div>

  <div class="contact">
    <p><b>Karthikeyan Chandru</b><br/>Senior Cloud Engineer</p>

    <p><b>Digambar Singh</b><br/>Cloud Engineer</p>
  </div>
</div>


<div class="footer">
Confidential Report | Meridian Solutions Pvt. Ltd. | AWS FinOps & Cloud Governance Partner
</div>

</body>
</html>
`;

   

    await page.setContent(html, { waitUntil: "domcontentloaded" });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true
    });

    await browser.close();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=AWS_Report.pdf"
    );

    res.end(pdf);

  } catch (err) {
    console.log(err);

    if (browser) await browser.close();

    res.status(500).send("Failed to generate PDF");
  }
});

/* ===================================================
   HEALTH CHECK (UNCHANGED)
=================================================== */
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running' });
});

/* ===================================================
   ERROR HANDLER (UNCHANGED)
=================================================== */
app.use((err, req, res, next) => {
  console.error('[v0] Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

/* ===================================================
   START SERVER
=================================================== */
app.listen(PORT, () => {
  console.log(`[v0] Backend running on port ${PORT}`);
});