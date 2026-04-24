import express from "express";
import { saveOrgBilling ,getOrgBilling } from "../controllers/billingController.js";

const router = express.Router();

router.post("/org", saveOrgBilling);
router.get("/org", getOrgBilling);

export default router;