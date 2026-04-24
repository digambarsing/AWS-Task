import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Server } from "lucide-react";

export default function Dashboards() {
  const [accounts, setAccounts] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBilling = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/account/billing/services");
        const data = await res.json();

        // Extract unique account IDs
        const uniqueAccounts = [...new Set(data.map((r) => r.AccountId))];
        setAccounts(uniqueAccounts);
      } catch (error) {
        console.error("Error fetching billing:", error);
      }
    };

    fetchBilling();
  }, []);

  const filtered = accounts.filter((acc) =>
    acc.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 bg-slate-950 min-h-screen text-white">
      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-4xl font-bold tracking-wide text-blue-400">
          AWS FinOps – Billing Dashboard
        </h1>
        <p className="text-slate-400 mt-1">
          Monitor and explore AWS account billing usage efficiently.
        </p>
      </div>

      {/* SEARCH BAR */}
      <div className="relative mb-8 w-full">
        <Search className="absolute left-3 top-3 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Search AWS Account ID..."
          className="w-full pl-10 p-3 bg-slate-800/60 border border-slate-700 rounded-lg 
                     focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* ACCOUNT GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {filtered.map((acc) => (
          <div
            key={acc}
            onClick={() => navigate(`/account/${acc}`)}
            className="p-5 rounded-xl bg-slate-800/70 border border-slate-700 
                       hover:border-blue-500 hover:bg-slate-800 cursor-pointer 
                       transition-all group shadow-md hover:shadow-blue-900/30"
          >
            <div className="flex items-center gap-3">
              <Server className="text-blue-400 group-hover:scale-110 transition" size={26} />
              <h2 className="text-lg font-semibold tracking-wide">{acc}</h2>
            </div>

            <p className="mt-4 text-sm text-slate-400">
              Click to view detailed billing and service costs →
            </p>

            {/* Hover Glow Effect */}
            <div className="mt-4 h-1 w-0 bg-blue-500 group-hover:w-full transition-all"></div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filtered.length === 0 && (
        <div className="text-center text-slate-400 mt-20 text-lg">
          No AWS account found matching "{search}"
        </div>
      )}
    </div>
  );
}