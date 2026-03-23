import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function CostSummary({ title, value, change, icon }) {
  const isPositive = change > 0;

  return (
    <div className="glass-effect rounded-xl p-6 hover:border-primary/50 transition">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-foreground/70 text-sm font-medium">{title}</h3>
        <span className="text-2xl">{icon}</span>
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-3xl font-bold text-foreground">
            ${typeof value === 'number' ? value.toFixed(2) : value}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1 text-sm font-medium px-2 py-1 rounded ${
              isPositive
                ? 'bg-danger/10 text-danger'
                : 'bg-success/10 text-success'
            }`}
          >
            {isPositive ? (
              <TrendingUp size={16} />
            ) : (
              <TrendingDown size={16} />
            )}
            <span>{Math.abs(change).toFixed(1)}%</span>
          </div>
          <span className="text-muted text-xs">vs. last period</span>
        </div>
      </div>
    </div>
  );
}
