import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CostChart from '../components/CostChart';
import ServiceBreakdown from '../components/ServiceBreakdown';
import AccountsList from '../components/AccountsList';

export default function Dashboard() {
  const [accounts, setAccounts] = useState(null);
  const [serviceCost, setserviceCost] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBillingData = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/billing/org");

        const allRecords = response.data.data;

        if (!allRecords || allRecords.length === 0) {
          setserviceCost([]);
          return;
        }

        const latest = allRecords[0];

        const chartData = latest.serviceCosts.map(item => ({
          name: item.serviceName,
          value: item.cost
        }));

        setserviceCost(chartData);

      } catch (error) {
        console.error("Error fetching billing data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBillingData();
  }, []);

  // Fetch accounts
  useEffect(() => {
    fetch("http://localhost:5000/api/accounts/get-all")
      .then(res => res.json())
      .then(data => {
        setAccounts(data.accounts);
      })
      .catch(err => console.error("Error fetching accounts:", err));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CostChart data={data?.costHistory || []} />
        </div>
        <div>
          <ServiceBreakdown data={serviceCost} />
        </div>
      </div>

      {/* Accounts Section */}
      <div>
        <AccountsList accounts={accounts} />
      </div>

    </div>
  );
}