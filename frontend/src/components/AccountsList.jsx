import React, { useState, useMemo } from 'react';
import { Cloud, ChevronRight, Search } from 'lucide-react';

export default function AccountsList({ accounts }) {
  const [search, setSearch] = useState("");

  // Filter + bring matched accounts on top
  const filteredAccounts = useMemo(() => {
    if (!accounts) return [];

    if (!search.trim()) return accounts;

    const s = search.toLowerCase();

    const matched = accounts.filter(
      acc =>
        acc.accountName.toLowerCase().includes(s) ||
        acc.accountId.includes(s)
    );

    const unmatched = accounts.filter(
      acc =>
        !acc.accountName.toLowerCase().includes(s) &&
        !acc.accountId.includes(s)
    );

    return [...matched, ...unmatched];
  }, [search, accounts]);

  return (
    <div className="glass-effect rounded-xl p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-foreground">Connected Accounts</h2>
        <p className="text-muted text-sm mt-1">Your AWS accounts and their current costs</p>
      </div>

      {/* 🔍 Search Bar */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-3 text-muted w-5 h-5" />
        <input
          type="text"
          placeholder="Search account name or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-lg bg-muted/20 border border-muted/30 
                     focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground"
        />
      </div>

      {filteredAccounts && filteredAccounts.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-muted/20">
                <th className="text-left py-3 px-4 text-foreground/70 font-medium text-sm">
                  Account Name
                </th>
                <th className="text-left py-3 px-4 text-foreground/70 font-medium text-sm">
                  Account ID
                </th>
                <th className="text-left py-3 px-4 text-foreground/70 font-medium text-sm">
                  Current Cost
                </th>
                <th className="text-left py-3 px-4 text-foreground/70 font-medium text-sm">
                  Status
                </th>
                <th className="text-right py-3 px-4 text-foreground/70 font-medium text-sm">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredAccounts.map((account) => (
                <tr key={account.id} className="border-b border-muted/10 hover:bg-primary/5 transition">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <Cloud size={18} className="text-primary" />
                      <span className="font-medium text-foreground">{account.accountName}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-foreground/70 font-mono text-sm">
                    {account.accountId}
                  </td>
                  <td className="py-4 px-4">
                    <span className="font-bold text-foreground">
                      ${typeof account.currentCost === 'number'
                        ? account.currentCost.toFixed(2)
                        : account.currentCost}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      account.status === 'active'
                        ? 'bg-success/10 text-success'
                        : 'bg-warning/10 text-warning'
                    }`}>
                      {account.status == 'ACTIVE' ? 'Active' : 'Closed'}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button className="text-primary hover:text-accent transition inline-flex items-center gap-1">
                      View <ChevronRight size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-12 text-center">
          <Cloud size={48} className="mx-auto text-muted/50 mb-3" />
          <p className="text-muted">No accounts connected yet</p>
        </div>
      )}
    </div>
  );
}