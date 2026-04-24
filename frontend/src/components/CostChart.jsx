import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";

export default function CostChart() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCostData = async () => {
    if (!startDate || !endDate) return;

    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5000/api/billing/daily?start=${startDate}&end=${endDate}`
      );
      const result = await response.json();
      setChartData(result);
    } catch (error) {
      console.error("Error fetching cost data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Export Excel
  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(chartData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "CostData");
    XLSX.writeFile(workbook, `cost_data_${startDate}_${endDate}.xlsx`);
  };

  // Export PDF
  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Cost Data", 10, 10);

    let y = 20;
    chartData.forEach((item) => {
      doc.text(`Date: ${item.date}   Cost: ${item.cost}`, 10, y);
      y += 8;
    });

    doc.save(`cost_data_${startDate}_${endDate}.pdf`);
  };

  return (
    <div className="glass-effect rounded-xl p-6">

      {/* Header + Buttons */}
      <div className="mb-6 flex items-center justify-between">
        
        <div>
          <h2 className="text-xl font-bold text-foreground">Cost Trend</h2>
          <p className="text-muted text-sm mt-1">
            Select a date range to view cost trend
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={downloadExcel}
            className="px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 text-sm"
          >
            Download Excel
          </button>

          <button
            onClick={downloadPDF}
            className="px-3 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 text-sm"
          >
            Download PDF
          </button>
        </div>

      </div>

      {/* Date Range Picker */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex flex-col">
          <label className="text-sm text-muted mb-1">Start Date</label>
          <input
            type="date"
            className="px-3 py-2 rounded-lg border border-muted/30 bg-muted/20 text-foreground"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="flex flex-col">
          <label className="text-sm text-muted mb-1">End Date</label>
          <input
            type="date"
            className="px-3 py-2 rounded-lg border border-muted/30 bg-muted/20 text-foreground"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <button
          onClick={fetchCostData}
          className="mt-6 md:mt-7 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/80"
        >
          Load Data
        </button>
      </div>

      {/* Chart */}
      {loading ? (
        <div className="h-80 flex items-center justify-center text-muted">
          Loading data...
        </div>
      ) : chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#475569" opacity={0.2} />
            <XAxis dataKey="date" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #475569",
                borderRadius: "8px",
              }}
              labelStyle={{ color: "#f1f5f9" }}
            />

            <Area
              type="monotone"
              dataKey="cost"
              stroke="#0ea5e9"
              fillOpacity={1}
              fill="url(#colorCost)"
              name="Daily Cost"
            />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-80 flex items-center justify-center text-muted">
          Select date range and click <b>Load Data</b>
        </div>
      )}
    </div>
  );
}