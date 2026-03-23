import mongoose from 'mongoose';

const BillingRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    accountId: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    service: {
      type: String,
      required: true,
    },
    cost: {
      type: Number,
      required: true,
    },
    usageAmount: {
      type: Number,
    },
    usageUnit: {
      type: String,
    },
    region: {
      type: String,
    },
    description: {
      type: String,
    },
    rawData: {
      type: Object,
    },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Index for faster queries
BillingRecordSchema.index({ userId: 1, date: -1 });
BillingRecordSchema.index({ accountId: 1, service: 1 });

export default mongoose.model('BillingRecord', BillingRecordSchema);
