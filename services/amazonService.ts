import axios from "axios";
import aws4 from "aws4";
import { URL } from "url";
import { getAccessToken } from "./amazonauthService";

const AWS_ACCESS_KEY = process.env.AWS_ACCESS_KEY_ID!;
const AWS_SECRET_KEY = process.env.AWS_SECRET_ACCESS_KEY!;
const SP_API_REGION = process.env.SPAPI_REGION || "us-east-1";
const SELLER_ID = process.env.SPAPI_SELLER_ID!;
const MARKETPLACE_ID = process.env.SPAPI_MARKETPLACE_ID!;

export async function getListingItem(sku: string) {
  const accessToken = await getAccessToken();

  const host = "sellingpartnerapi-na.amazon.com";
  const path = `/listings/2021-08-01/items/${SELLER_ID}/${sku}?marketplaceIds=${MARKETPLACE_ID}`;
  const url = new URL(`https://${host}${path}`);

  const opts = {
    host,
    path: url.pathname + url.search,
    service: "execute-api",
    region: SP_API_REGION,
    method: "GET",
    headers: {
      "x-amz-access-token": accessToken,
    },
  };

  aws4.sign(opts, {
    accessKeyId: AWS_ACCESS_KEY,
    secretAccessKey: AWS_SECRET_KEY,
  });

  const response = await axios.get(url.toString(), {
    headers: opts.headers,
  });

  return response.data;
}

export async function patchListingItem(sku: string, patches: any[]) {
  const accessToken = await getAccessToken();

  const host = "sellingpartnerapi-na.amazon.com";
  const path = `/listings/2021-08-01/items/${SELLER_ID}/${sku}`;
  const url = new URL(
    `https://${host}${path}?marketplaceIds=${MARKETPLACE_ID}`
  );

  const opts = {
    host,
    path: url.pathname + url.search,
    service: "execute-api",
    region: SP_API_REGION,
    method: "PATCH",
    body: JSON.stringify({
      productType: "PRODUCT",
      patches,
    }),
    headers: {
      "Content-Type": "application/json",
      "x-amz-access-token": accessToken,
    },
  };

  aws4.sign(opts, {
    accessKeyId: AWS_ACCESS_KEY,
    secretAccessKey: AWS_SECRET_KEY,
  });

  const response = await axios.patch(
    url.toString(),
    {
      productType: "PRODUCT",
      patches,
    },
    {
      headers: opts.headers,
    }
  );

  return response.data;
}

// for putListingItem
export async function putListingItem(sku: string, listingData: any) {
  const accessToken = await getAccessToken();

  const host = "sellingpartnerapi-na.amazon.com";
  const path = `/listings/2021-08-01/items/${SELLER_ID}/${sku}`;
  const url = new URL(`https://${host}${path}`);

  const opts = {
    host,
    path: url.pathname,
    service: "execute-api",
    region: SP_API_REGION,
    method: "PUT",
    headers: {
      "x-amz-access-token": accessToken,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(listingData),
  };

  aws4.sign(opts, {
    accessKeyId: AWS_ACCESS_KEY,
    secretAccessKey: AWS_SECRET_KEY,
  });

  const response = await axios.put(url.toString(), listingData, {
    headers: opts.headers,
  });

  return response.data;
}

export async function deleteListingItem(sku: string) {
  const accessToken = await getAccessToken();

  const host = "sellingpartnerapi-na.amazon.com";
  const path = `/listings/2021-08-01/items/${SELLER_ID}/${sku}`;
  const url = new URL(`https://${host}${path}`);

  const opts = {
    host,
    path: url.pathname,
    service: "execute-api",
    region: SP_API_REGION,
    method: "DELETE",
    headers: {
      "x-amz-access-token": accessToken,
    },
  };

  aws4.sign(opts, {
    accessKeyId: AWS_ACCESS_KEY,
    secretAccessKey: AWS_SECRET_KEY,
  });

  try {
    const response = await axios.delete(url.toString(), {
      headers: opts.headers,
    });

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to delete the listing."
    );
  }
}
