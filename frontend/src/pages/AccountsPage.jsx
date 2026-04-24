import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Globe, Layers, Calendar, Download } from "lucide-react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function AccountsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [serviceData, setServiceData] = useState([]);
  const [regionData, setRegionData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  useEffect(() => {
    if (!start || !end) return;

    const fetchData = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `http://localhost:5000/api/account/billing/details?account=${id}&start=${start}&end=${end}`
        );

        const json = await res.json();
        const rows = Array.isArray(json.rows) ? json.rows : [];

        let totalCost = 0;
        const services = new Map();
        const regions = new Map();

        rows.forEach((r) => {
          if (!r) return;

          const service = r.Service || "Unknown Service";
          const region = r.Region || "Unknown Region";
          const cost = Number(r.RegionCost || 0);

          totalCost += cost;

          services.set(service, (services.get(service) || 0) + cost);
          regions.set(region, (regions.get(region) || 0) + cost);
        });

        setServiceData([...services.entries()]);
        setRegionData([...regions.entries()]);
        setTotal(totalCost);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, start, end]);

  // ==============================
  // 🔥 EXPORT EXCEL FUNCTION
  // ==============================
  const exportExcel = () => {
    const serviceSheet = serviceData.map(([service, cost]) => ({
      Service: service,
      Cost: cost,
    }));

    const regionSheet = regionData.map(([region, cost]) => ({
      Region: region,
      Cost: cost,
    }));

    const summarySheet = [
      { Metric: "Account", Value: id },
      { Metric: "Start Date", Value: start },
      { Metric: "End Date", Value: end },
      { Metric: "Total Cost", Value: total },
      {
        Metric: "Top Service",
        Value: serviceData.sort((a, b) => b[1] - a[1])[0]?.[0] || "-",
      },
      {
        Metric: "Top Region",
        Value: regionData.sort((a, b) => b[1] - a[1])[0]?.[0] || "-",
      },
    ];

    const wb = XLSX.utils.book_new();

    const ws1 = XLSX.utils.json_to_sheet(summarySheet);
    const ws2 = XLSX.utils.json_to_sheet(serviceSheet);
    const ws3 = XLSX.utils.json_to_sheet(regionSheet);

    XLSX.utils.book_append_sheet(wb, ws1, "Summary");
    XLSX.utils.book_append_sheet(wb, ws2, "Services");
    XLSX.utils.book_append_sheet(wb, ws3, "Regions");

    const excelBuffer = XLSX.write(wb, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });

    saveAs(file, `${id}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded"
        >
          <ArrowLeft size={18} /> Back
        </button>

        <button
          onClick={exportExcel}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded"
        >
          <Download size={18} /> Export Excel
        </button>
      </div>

      {/* SUMMARY REPORT (CLIENT VIEW) */}
      <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 mb-6">
        <h2 className="text-xl font-bold mb-3">Client Summary Report</h2>

        <div className="grid grid-cols-2 gap-4 text-slate-300">
          <p><b>Account:</b> {id}</p>
          <p><b>Total Cost:</b> ${total.toFixed(2)}</p>
          <p><b>Top Service:</b> {serviceData.sort((a,b)=>b[1]-a[1])[0]?.[0] || "-"}</p>
          <p><b>Top Region:</b> {regionData.sort((a,b)=>b[1]-a[1])[0]?.[0] || "-"}</p>
        </div>
      </div>

      {/* DATE FILTER */}
      <div className="flex gap-4 mb-6">
        <input type="date" value={start} onChange={(e)=>setStart(e.target.value)} className="bg-slate-800 p-2 rounded"/>
        <input type="date" value={end} onChange={(e)=>setEnd(e.target.value)} className="bg-slate-800 p-2 rounded"/>
      </div>

      {/* LOADING */}
      {loading ? (
        <p className="text-slate-400">Loading...</p>
      ) : (
        <>
          {/* TOTAL */}
          <h2 className="text-3xl font-bold mb-6 text-blue-400">
            Total: ${total.toFixed(2)}
          </h2>

          {/* TABLES */}
          <div className="mb-6">
            <h3 className="text-xl mb-2">Service Breakdown</h3>
            <table className="w-full border border-slate-700">
              <thead>
                <tr className="bg-slate-800">
                  <th className="p-2">Service</th>
                  <th className="p-2">Cost</th>
                </tr>
              </thead>
              <tbody>
                {serviceData.map(([s,c])=>(
                  <tr key={s}>
                    <td className="p-2">{s}</td>
                    <td className="p-2">{c.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="text-xl mb-2">Region Breakdown</h3>
            <table className="w-full border border-slate-700">
              <thead>
                <tr className="bg-slate-800">
                  <th className="p-2">Region</th>
                  <th className="p-2">Cost</th>
                </tr>
              </thead>
              <tbody>
                {regionData.map(([r,c])=>(
                  <tr key={r}>
                    <td className="p-2">{r}</td>
                    <td className="p-2">{c.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}