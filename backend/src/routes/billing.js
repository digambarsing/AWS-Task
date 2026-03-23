import express from 'express';
import axios from 'axios';
import { authenticate } from '../middleware/auth.js';
import BillingRecord from '../models/BillingRecord.js';
import BillingAccount from '../models/BillingAccount.js';
import { subDays, startOfDay, endOfDay } from 'date-fns';

const router = express.Router();

// Get dashboard data
router.get('/dashboard', authenticate, async (req, res) => {
  try {
    const { range = '30days' } = req.query;
    
    let daysBack = 30;
    if (range === '7days') daysBack = 7;
    if (range === '90days') daysBack = 90;

    const startDate = startOfDay(subDays(new Date(), daysBack));
    const endDate = endOfDay(new Date());

    // Get all billing records for user
    const records = await BillingRecord.find({
      userId: req.userId,
      date: { $gte: startDate, $lte: endDate },
    });

    // Get billing accounts
    const accounts = await BillingAccount.find({ userId: req.userId });

    // Calculate totals
    const totalCost = records.reduce((sum, record) => sum + record.cost, 0);
    const avgDailyCost = totalCost / daysBack;
    const estimatedMonthly = avgDailyCost * 30;

    // Service breakdown
    const serviceBreakdown = {};
    records.forEach((record) => {
      if (!serviceBreakdown[record.service]) {
        serviceBreakdown[record.service] = 0;
      }
      serviceBreakdown[record.service] += record.cost;
    });

    const services = Object.entries(serviceBreakdown).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2)),
    }));

    // Cost history (daily aggregation)
    const costByDate = {};
    records.forEach((record) => {
      const dateStr = new Date(record.date).toISOString().split('T')[0];
      if (!costByDate[dateStr]) {
        costByDate[dateStr] = 0;
      }
      costByDate[dateStr] += record.cost;
    });

    const costHistory = Object.entries(costByDate)
      .map(([date, cost]) => ({
        date,
        cost: parseFloat(cost.toFixed(2)),
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    // Transform accounts
    const accountsList = accounts.map((account) => ({
      id: account._id,
      name: account.accountName,
      accountId: account.accountId,
      currentCost: parseFloat(account.totalCost.toFixed(2)),
      status: account.status,
    }));

    res.json({
      totalCost: parseFloat(totalCost.toFixed(2)),
      avgDailyCost: parseFloat(avgDailyCost.toFixed(2)),
      estimatedMonthly: parseFloat(estimatedMonthly.toFixed(2)),
      costChange: Math.random() * 20 - 10, // Mock data
      dailyChange: Math.random() * 15 - 7,
      monthlyChange: Math.random() * 25 - 12,
      trendChange: Math.random() * 10 - 5,
      costHistory,
      serviceBreakdown: services,
      accounts: accountsList,
    });
  } catch (error) {
    console.error('[v0] Dashboard error:', error);
    res.status(500).json({ error: 'Failed to get dashboard data' });
  }
});

// Sync billing data from Python service
router.post('/sync', authenticate, async (req, res) => {
  try {
    const { accountId } = req.body;

    // Call Python microservice
    const response = await axios.post(
      `${process.env.PYTHON_SERVICE_URL}/sync`,
      {
        accountId,
        userId: req.userId,
      }
    );

    // Save records to MongoDB
    if (response.data.records) {
      const records = response.data.records.map((record) => ({
        ...record,
        userId: req.userId,
      }));

      await BillingRecord.insertMany(records, { ordered: false }).catch((err) => {
        // Ignore duplicate key errors
        if (err.code !== 11000) throw err;
      });
    }

    res.json({ success: true, message: 'Sync completed' });
  } catch (error) {
    console.error('[v0] Sync error:', error);
    res.status(500).json({ error: 'Sync failed' });
  }
});

// Get accounts
router.get('/accounts', authenticate, async (req, res) => {
  try {
    const accounts = await BillingAccount.find({ userId: req.userId });
    res.json(accounts);
  } catch (error) {
    console.error('[v0] Get accounts error:', error);
    res.status(500).json({ error: 'Failed to get accounts' });
  }
});

// Add AWS account
router.post('/accounts', authenticate, async (req, res) => {
  try {
    const { accountId, accountName, accessKey, secretKey } = req.body;

    const account = new BillingAccount({
      userId: req.userId,
      accountId,
      accountName,
      status: 'syncing',
    });

    await account.save();

    res.status(201).json(account);
  } catch (error) {
    console.error('[v0] Add account error:', error);
    res.status(500).json({ error: 'Failed to add account' });
  }
});

export default router;
