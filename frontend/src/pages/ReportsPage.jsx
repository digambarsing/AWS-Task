// ReportsPage.jsx
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FileText,
  Building2,
  Fingerprint,
  ShieldCheck,
  Download,
  BarChart3,
  CalendarRange,
  ArrowLeft,
} from "lucide-react";

export default function ReportsPage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const data = {
    accountName: state?.accountName || "N/A",
    accountId: state?.accountId || "N/A",
    status: state?.status || "N/A",
  };

  const downloadPDF = () => {
    if (!startDate || !endDate) {
      alert("Please select billing range first");
      return;
    }

   window.open(
`http://localhost:5000/api/generate-pdf?accountId=${data.accountId}&start=${startDate}&end=${endDate}`
)
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "40px",
        background:
          "linear-gradient(135deg,#0f172a,#172554,#1d4ed8,#38bdf8)",
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      {/* TOP ACTION BAR */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "18px",
        }}
      >
        {/* BACK BUTTON */}
        <button
          onClick={() => navigate("/accounts")}
          style={{
            background: "rgba(255,255,255,0.08)",
            color: "#fff",
            border: "1px solid rgba(255,255,255,0.12)",
            padding: "10px 18px",
            borderRadius: "12px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: "600",
            backdropFilter: "blur(10px)",
          }}
        >
          <ArrowLeft size={18} />
          Back to Accounts
        </button>
      </div>

      {/* HEADER */}
      <div
        style={{
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.12)",
          backdropFilter: "blur(14px)",
          borderRadius: "20px",
          padding: "28px",
          color: "#fff",
          marginBottom: "28px",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "34px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <FileText size={34} />
          AWS Executive Report Dashboard
        </h1>

        <p
          style={{
            marginTop: "10px",
            color: "rgba(255,255,255,0.82)",
            fontSize: "15px",
          }}
        >
          Enterprise-grade billing reports for FinOps, management review and
          client presentations.
        </p>
      </div>

      {/* TOP GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
          gap: "20px",
        }}
      >
        <Card
          icon={<Building2 size={24} />}
          title="Client Name"
          value={data.accountName}
        />

        <Card
          icon={<Fingerprint size={24} />}
          title="Account ID"
          value={data.accountId}
        />

        <Card
          icon={<ShieldCheck size={24} />}
          title="Account Status"
          value={data.status}
          status={data.status}
        />
      </div>

      {/* REPORT SUMMARY */}
      <div
        style={{
          marginTop: "28px",
          background: "#ffffff",
          borderRadius: "20px",
          padding: "30px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.12)",
        }}
      >
        {/* TOP HEADER + DATE FILTER */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "20px",
            flexWrap: "wrap",
            alignItems: "flex-start",
          }}
        >
          <div>
            <h2
              style={{
                marginTop: 0,
                color: "#0f172a",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                fontSize: "24px",
                marginBottom: "8px",
              }}
            >
              <BarChart3 size={26} />
              Report Summary
            </h2>

            <p
              style={{
                margin: 0,
                color: "#64748b",
                fontSize: "14px",
              }}
            >
              Generate custom AWS billing report using selected date range.
            </p>
          </div>

          {/* DATE FILTER */}
          <div
            style={{
              minWidth: "340px",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "18px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontWeight: "700",
                color: "#0f172a",
                marginBottom: "14px",
                fontSize: "15px",
              }}
            >
              <CalendarRange size={18} />
              Billing Period Filter
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
              }}
            >
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={dateInput}
              />

              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={dateInput}
              />
            </div>
          </div>
        </div>

        {/* SUMMARY */}
        <div
          style={{
            marginTop: "26px",
            color: "#334155",
            lineHeight: "2",
            fontSize: "15px",
            fontWeight: "500",
          }}
        >
          <p>✔ Executive billing report prepared for <b>{data.accountName}</b></p>
          <p>✔ Custom selected billing range cost analysis</p>
          <p>✔ AWS service-wise cost allocation & consumption summary</p>
          <p>✔ FinOps ready report for management and customer review</p>
          <p>✔ Daily trends, optimization insights & governance visibility</p>
        </div>

        {/* BUTTON */}
        <button
          onClick={downloadPDF}
          style={{
            marginTop: "24px",
            background:
              "linear-gradient(90deg,#2563eb,#1d4ed8,#0ea5e9)",
            color: "#fff",
            border: "none",
            padding: "14px 24px",
            borderRadius: "12px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "15px",
            fontWeight: "700",
            boxShadow: "0 10px 24px rgba(37,99,235,0.35)",
          }}
        >
          <Download size={18} />
          Generate PDF Report
        </button>
      </div>

      {/* FOOTER */}
      <div
        style={{
          textAlign: "center",
          marginTop: "30px",
          color: "#ffffff",
          opacity: 0.85,
          fontSize: "14px",
        }}
      >
        Powered by Meridian Solutions Pvt. Ltd.
      </div>
    </div>
  );
}

function Card({ icon, title, value, status }) {
  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "18px",
        padding: "24px",
        boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
      }}
    >
      <IconBox icon={icon} />

      <h4 style={{ margin: "14px 0 8px", color: "#64748b", fontSize: "14px" }}>
        {title}
      </h4>

      <h2
        style={{
          margin: 0,
          color:
            title === "Account Status"
              ? status === "ACTIVE"
                ? "#16a34a"
                : "#dc2626"
              : "#0f172a",
          fontSize: "28px",
          fontWeight: "700",
          wordBreak: "break-word",
        }}
      >
        {value}
      </h2>
    </div>
  );
}

function IconBox({ icon }) {
  return (
    <div
      style={{
        width: "52px",
        height: "52px",
        borderRadius: "14px",
        background: "#eff6ff",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "#2563eb",
      }}
    >
      {icon}
    </div>
  );
}

const dateInput = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #dbe2ea",
  outline: "none",
  fontSize: "14px",
  color: "#0f172a",
  background: "#ffffff",
};