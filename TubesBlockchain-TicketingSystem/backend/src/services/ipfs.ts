import { env } from "../config";

interface PinataUploadResponse {
  IpfsHash: string;
  PinSize: number;
  Timestamp: string;
}

interface UploadResult {
  ipfsHash: string;
  url: string;
}

export async function uploadFileToIPFS(
  file: File | Buffer,
  filename: string,
  metadata?: Record<string, unknown>
): Promise<UploadResult> {
  if (!env.PINATA_JWT) {
    throw new Error("PINATA_JWT is not configured");
  }

  const formData = new FormData();

  if (file instanceof Buffer) {
    const blob = new Blob([file]);
    formData.append("file", blob, filename);
  } else {
    // File may be a web File - narrow for TS
    formData.append("file", file as File, filename);
  }

  const pinataMetadata = {
    name: metadata?.name || filename,
    keyvalues: metadata || {},
  };

  formData.append("pinataMetadata", JSON.stringify(pinataMetadata));

  const response = await fetch(`${env.PINATA_API_URL}/pinning/pinFileToIPFS`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.PINATA_JWT}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to upload file to IPFS: ${error}`);
  }

  const data = (await response.json()) as PinataUploadResponse;

  return {
    ipfsHash: data.IpfsHash,
    url: `${env.PINATA_GATEWAY_URL}/${data.IpfsHash}`,
  };
}

export async function uploadJSONToIPFS(
  jsonData: Record<string, unknown>,
  name?: string
): Promise<UploadResult> {
  if (!env.PINATA_JWT) {
    throw new Error("PINATA_JWT is not configured");
  }

  const body = {
    pinataMetadata: {
      name: name || "json-data",
    },
    pinataContent: jsonData,
  };

  const response = await fetch(`${env.PINATA_API_URL}/pinning/pinJSONToIPFS`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.PINATA_JWT}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to upload JSON to IPFS: ${error}`);
  }

  const data = (await response.json()) as PinataUploadResponse;

  return {
    ipfsHash: data.IpfsHash,
    url: `${env.PINATA_GATEWAY_URL}/${data.IpfsHash}`,
  };
}

export async function unpinFromIPFS(ipfsHash: string): Promise<void> {
  if (!env.PINATA_JWT) {
    throw new Error("PINATA_JWT is not configured");
  }

  const response = await fetch(
    `${env.PINATA_API_URL}/pinning/unpin/${ipfsHash}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${env.PINATA_JWT}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to unpin from IPFS: ${error}`);
  }
}

export function getIPFSUrl(ipfsHash: string): string {
  return `${env.PINATA_GATEWAY_URL}/${ipfsHash}`;
}
