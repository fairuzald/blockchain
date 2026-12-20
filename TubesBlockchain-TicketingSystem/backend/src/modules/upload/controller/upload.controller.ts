import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { authMiddleware } from "../../../middleware/auth.middleware";
import {
  CommonResponses,
  successResponse,
  errorResponse,
} from "../../../core/response";
import { uploadFileToIPFS, uploadJSONToIPFS } from "../../../services/ipfs";
import { generateQRCode } from "../../../services/qrcode";

const uploadFileRoute = createRoute({
  method: "post",
  path: "/ipfs",
  tags: ["Upload"],
  middleware: [authMiddleware] as const,
  request: {
    body: {
      content: {
        "multipart/form-data": {
          schema: z.object({
            file: z.instanceof(File),
            name: z.string().optional(),
          }),
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              ipfsHash: z.string(),
              url: z.string(),
            }),
          }),
        },
      },
      description: "File uploaded successfully",
    },
    401: CommonResponses.Unauthorized,
    400: CommonResponses.BadRequest,
  },
});

const uploadJSONRoute = createRoute({
  method: "post",
  path: "/ipfs/json",
  tags: ["Upload"],
  middleware: [authMiddleware] as const,
  request: {
    body: {
      content: {
        "application/json": {
          schema: z.object({
            data: z.record(z.unknown()),
            name: z.string().optional(),
          }),
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              ipfsHash: z.string(),
              url: z.string(),
            }),
          }),
        },
      },
      description: "JSON uploaded successfully",
    },
    401: CommonResponses.Unauthorized,
    400: CommonResponses.BadRequest,
  },
});

const generateQRRoute = createRoute({
  method: "post",
  path: "/qrcode",
  tags: ["Upload"],
  middleware: [authMiddleware] as const,
  request: {
    body: {
      content: {
        "application/json": {
          schema: z.object({
            tokenId: z.number().int().nonnegative(),
            contractAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
          }),
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              dataUrl: z.string(),
              ipfsUrl: z.string(),
              ipfsHash: z.string(),
              qrData: z.object({
                tokenId: z.number(),
                contractAddress: z.string(),
              }),
            }),
          }),
        },
      },
      description: "QR code generated successfully",
    },
    401: CommonResponses.Unauthorized,
    400: CommonResponses.BadRequest,
  },
});

export const uploadController = new OpenAPIHono();

uploadController.openapi(uploadFileRoute, async (c) => {
  const { file, name } = await c.req.parseBody();

  if (!(file instanceof File)) {
    return c.json(errorResponse("File is required"), 400);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const filename = name || file.name || "upload";

  const result = await uploadFileToIPFS(buffer, filename as string);

  return c.json(successResponse(result, "File uploaded successfully"), 200);
});

uploadController.openapi(uploadJSONRoute, async (c) => {
  const { data, name } = c.req.valid("json");

  const result = await uploadJSONToIPFS(data, name);

  return c.json(successResponse(result, "JSON uploaded successfully"), 200);
});

uploadController.openapi(generateQRRoute, async (c) => {
  const body = c.req.valid("json");

  const result = await generateQRCode(body);

  return c.json(successResponse(result, "QR code generated successfully"), 200);
});
