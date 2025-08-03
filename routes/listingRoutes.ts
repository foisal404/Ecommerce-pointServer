import express from "express";
import {
  deleteListing,
  getListing,
  patchListing,
  putListing,
} from "../controllers/amazonlistingController";

const router = express.Router();

router.get("/get-listing", getListing);

router.patch("/patch-listing/:sku", patchListing);

router.put("/put-listing/:sku", putListing);

router.delete("/delete-listing/:sku", deleteListing);

export default router;
