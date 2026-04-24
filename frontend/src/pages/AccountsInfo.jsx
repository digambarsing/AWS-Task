// AccountsInfo.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  User,
  BadgeCheck,
  Mail,
  Fingerprint,
  Info,
  FileText,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AccountsInfo() {
  const [accounts, setAccounts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/accountsinfo")
      .then((res) => {
        setAccounts(res.data.accounts);
        setFiltered(res.data.accounts);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleSearch = (value) => {
    setSearch(value);

    if (!value.trim()) {
      setFiltered(accounts);
      return;
    }

    const result = accounts.filter(
      (acc) =>
        acc.accountName.toLowerCase().includes(value.toLowerCase()) ||
        acc.accountId.includes(value)
    );

    setFiltered(result);
  };

  const openReport = (acc) => {
    navigate("/reports", {
      state: {
        accountName: acc.accountName,
        accountId: acc.accountId,
        status: acc.status,
      },
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-semibold text-slate-200 mb-4">
        AWS Accounts Overview
      </h1>

      {/* Search Bar */}
      <input
        type="text"
        placeholder="Search by account name or ID..."
        className="bg-slate-900 border border-slate-700 text-slate-100 p-3 rounded-xl w-80 mb-6"
        value={search}
        onChange={(e) => handleSearch(e.target.value)}
      />

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((acc) => (
          <div
            key={acc._id}
            className="bg-slate-900 border border-slate-700 rounded-xl p-5 shadow-lg hover:border-blue-500 transition-all duration-300"
          >
            {/* Header */}
            <div className="flex justify-between mb-4">
              <div className="flex gap-2 items-center">
                <User className="text-blue-400" size={18} />
                <h2 className="text-slate-200 font-semibold">
                  {acc.accountName}
                </h2>
              </div>


<div
  className={`text-xs px-3 py-1 rounded-md whitespace-nowrap h-fit self-start ${
    acc.status === "ACTIVE"
      ? "bg-green-500/20 text-green-400 border border-green-500/30"
      : "bg-red-500/20 text-red-400 border border-red-500/30"
  }`}
>
  {acc.status}
</div>
            </div>

            {/* Account ID */}
            <div className="text-slate-300 flex gap-2 mb-2">
              <Fingerprint size={16} />
              {acc.accountId}
            </div>

            {/* Email */}
            <div className="text-slate-300 flex gap-2 mb-2">
              <Mail size={16} />
              {acc.email}
            </div>

            {/* Joined Method */}
            <div className="text-slate-300 flex gap-2 mb-2">
              <BadgeCheck size={16} className="text-purple-400" />
              {acc.joinedMethod}
            </div>

            {/* Timestamp */}
            <div className="text-slate-400 flex gap-2 mb-4 text-sm">
              <Info size={16} />
              {new Date(acc.joinedTimestamp).toLocaleString()}
            </div>

            {/* Report Button */}
            <button
              onClick={() => openReport(acc)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <FileText size={16} />
              View Report
            </button>
          </div>
        ))}

        {/* No Result */}
        {filtered.length === 0 && (
          <p className="text-center text-slate-500 col-span-full text-lg">
            No matching accounts found.
          </p>
        )}
      </div>
    </div>
  );
}