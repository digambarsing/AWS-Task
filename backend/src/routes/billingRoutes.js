import express from "express";
import {
  saveserviceBilling,
  getAllBilling,
  getAccountBillingDetails 
} from "../controllers/billingController.js";

const router = express.Router();

router.post("/services", saveserviceBilling);
router.get("/services", getAllBilling);
router.get("/details", getAccountBillingDetails);

export default router;