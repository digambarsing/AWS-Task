import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const COLORS = ['#0ea5e9', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function ServiceBreakdown({ data }) {
  return (
    <div className="glass-effect rounded-xl p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-foreground">Service Breakdown</h2>
        <p className="text-muted text-sm mt-1">Cost by AWS service</p>
      </div>

      {data && data.length > 0 ? (
        <div>
          <ResponsiveContainer width="100%" height={146}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={35}
                outerRadius={55}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                }}
                labelStyle={{ color: '#f1f5f9' }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Scrollable service list */}
          <div
            className="mt-4 space-y-2 overflow-y-auto"
            style={{ maxHeight: "252px", paddingRight: "8px" }}
          >
            {data.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  ></div>
                  <span className="text-foreground/70">{item.name}</span>
                </div>

                <span className="text-foreground font-medium">
                  ${Number(item.value || 0).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

        </div>
      ) : (
        <div className="h-80 flex items-center justify-center text-muted">
          No data available
        </div>
      )}
    </div>
  );
}