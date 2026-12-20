import QRCode from 'qrcode';
import { uploadFileToIPFS } from './ipfs';
import { env } from '../config';

export interface QRCodeData {
  tokenId: number;
  contractAddress: string;
}

export interface QRCodeResult {
  dataUrl: string;
  ipfsUrl: string;
  ipfsHash: string;
  qrData: QRCodeData;
}

export async function generateQRCode(
  data: QRCodeData
): Promise<QRCodeResult> {
  const qrPayload = JSON.stringify({
    tokenId: data.tokenId,
    contractAddress: data.contractAddress,
  });

  const dataUrl = await QRCode.toDataURL(qrPayload, {
    errorCorrectionLevel: 'H',
    width: 512,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
  });

  const base64Data = dataUrl.split(',')[1];
  if (!base64Data) {
    throw new Error('Failed to generate QR code: invalid data URL format');
  }
  const buffer = Buffer.from(base64Data, 'base64');

  const { ipfsHash, url } = await uploadFileToIPFS(
    buffer,
    `qr-${data.tokenId}.png`,
    {
      type: 'qr-code',
      tokenId: data.tokenId,
      contractAddress: data.contractAddress,
    }
  );

  return {
    dataUrl,
    ipfsUrl: url,
    ipfsHash,
    qrData: data,
  };
}

export function parseQRCode(qrData: string): QRCodeData {
  try {
    const parsed = JSON.parse(qrData);
    return {
      tokenId: parsed.tokenId,
      contractAddress: parsed.contractAddress,
    };
  } catch (error) {
    throw new Error('Invalid QR code data format');
  }
}

export async function generateQRCodeForTicket(
  tokenId: number
): Promise<QRCodeResult> {
  const contractAddress = env.EVENT_TICKET_ADDRESS;
  if (!contractAddress) {
    throw new Error('EVENT_TICKET_ADDRESS is not configured');
  }

  return generateQRCode({
    tokenId,
    contractAddress,
  });
}
