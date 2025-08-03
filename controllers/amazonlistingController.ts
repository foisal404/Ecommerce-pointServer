import { Request, Response, NextFunction } from "express";
import {
  deleteListingItem,
  getListingItem,
  patchListingItem,
  putListingItem,
} from "../services/amazonService";

export const getListing = async (req, res, next: NextFunction) => {
  try {
    const { sku } = req.query;
    if (!sku || typeof sku !== "string") {
      return res
        .status(400)
        .json({ error: "SKU is required and must be a string." });
    }

    const data = await getListingItem(sku);
    res.json(data);
  } catch (error: any) {
    next(error);
  }
};

export const patchListing = async (req, res, next: NextFunction) => {
  try {
    const { sku } = req.params;
    const { patches } = req.body; // Array of patch operations

    if (!sku || typeof sku !== "string") {
      return res.status(400).json({ error: "SKU is required in the URL." });
    }

    if (!patches || !Array.isArray(patches)) {
      return res
        .status(400)
        .json({ error: "Patches array is required in body." });
    }

    const data = await patchListingItem(sku, patches);
    res.json(data);
  } catch (error: any) {
    next(error);
  }
};

export async function putListing(req, res) {
  const { sku } = req.params;
  const { listingData } = req.body;

  if (!sku || !listingData) {
    return res.status(400).json({ error: "SKU and listingData are required." });
  }

  try {
    const updatedListing = await putListingItem(sku, listingData);
    res.json(updatedListing);
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Something went wrong." });
  }
}

// delete listing item
export async function deleteListing(req, res) {
  const { sku } = req.params;

  if (!sku || typeof sku !== "string") {
    return res
      .status(400)
      .json({ error: "SKU is required and must be a string." });
  }

  try {
    const result = await deleteListingItem(sku);
    res.json({ message: "Listing deleted successfully", data: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Something went wrong." });
  }
}
