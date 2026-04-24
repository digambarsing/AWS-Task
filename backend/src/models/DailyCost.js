import mongoose from "mongoose";

const DailyCostSchema = new mongoose.Schema({
  date: {
    type: String,
    required: true,
    unique: true,     // ensures no duplicate dates
  },
  cost: {
    type: Number,
    required: true,
  }
}, { timestamps: true });

export const DailyCost = mongoose.model("DailyCost", DailyCostSchema);