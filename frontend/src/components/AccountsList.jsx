import React from 'react';
import { Cloud, ChevronRight } from 'lucide-react';

export default function AccountsList({ accounts }) {
  return (
    <div className="glass-effect rounded-xl p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-foreground">Connected Accounts</h2>
        <p className="text-muted text-sm mt-1">Your AWS accounts and their current costs</p>
      </div>

      {accounts && accounts.length > 0 ? (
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
              {accounts.map((account) => (
                <tr key={account.id} className="border-b border-muted/10 hover:bg-primary/5 transition">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <Cloud size={18} className="text-primary" />
                      <span className="font-medium text-foreground">{account.name}</span>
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
                      {account.status === 'active' ? 'Active' : 'Syncing'}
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
