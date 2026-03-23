import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CostSummary from '../components/CostSummary';
import CostChart from '../components/CostChart';
import ServiceBreakdown from '../components/ServiceBreakdown';
import AccountsList from '../components/AccountsList';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState('30days');

  useEffect(() => {
    fetchDashboardData();
  }, [dateRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const response = await axios.get('http://localhost:5000/api/billing/dashboard', {
        params: { range: dateRange },
        headers: {
          'Content-Type': 'application/json',
        },
      });
      setData(response.data);
      setError(null);
    } catch (err) {
      console.error('[v0] Dashboard fetch error:', {
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data,
        message: err.message,
        config: err.config?.url,
      });
      
      const errorMessage = err.response?.data?.error || err.response?.statusText || err.message || 'Unknown error occurred';
      setError(`Error (${err.response?.status || 'Unknown'}): ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-danger/10 border border-danger/50 rounded-lg p-4 text-danger">
        Error loading dashboard: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Billing Dashboard</h1>
          <p className="text-muted mt-2">Monitor your AWS costs and usage</p>
        </div>
        <div className="flex gap-2">
          {['7days', '30days', '90days'].map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-4 py-2 rounded-lg transition ${
                dateRange === range
                  ? 'bg-primary text-background'
                  : 'bg-secondary text-foreground hover:bg-secondary/80'
              }`}
            >
              {range === '7days' ? '7 Days' : range === '30days' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Cost Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <CostSummary
          title="Total Cost"
          value={data?.totalCost || 0}
          change={data?.costChange || 0}
          icon="💰"
        />
        <CostSummary
          title="Avg Daily Cost"
          value={data?.avgDailyCost || 0}
          change={data?.dailyChange || 0}
          icon="📊"
        />
        <CostSummary
          title="Estimated Monthly"
          value={data?.estimatedMonthly || 0}
          change={data?.monthlyChange || 0}
          icon="📈"
        />
        <CostSummary
          title="Cost Trend"
          value={data?.costTrend || 0}
          change={data?.trendChange || 0}
          icon="📉"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CostChart data={data?.costHistory || []} />
        </div>
        <div>
          <ServiceBreakdown data={data?.serviceBreakdown || []} />
        </div>
      </div>

      {/* Accounts Section */}
      <div>
        <AccountsList accounts={data?.accounts || []} />
      </div>
    </div>
  );
}
