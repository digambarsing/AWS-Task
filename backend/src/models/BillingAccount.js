import mongoose from 'mongoose';

const BillingAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    accountId: {
      type: String,
      required: true,
      unique: true,
    },
    accountName: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'syncing', 'error'],
      default: 'active',
    },
    lastSyncDate: {
      type: Date,
    },
    syncStatus: {
      type: String,
      default: 'pending',
    },
    totalCost: {
      type: Number,
      default: 0,
    },
    estimatedMonthlyCost: {
      type: Number,
      default: 0,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
    services: [
      {
        serviceName: String,
        cost: Number,
        percentage: Number,
      },
    ],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Index for faster queries
BillingAccountSchema.index({ userId: 1 });
BillingAccountSchema.index({ accountId: 1 });

export default mongoose.model('BillingAccount', BillingAccountSchema);
