import * as Minio from "minio";
import { env } from "../config";
import { InternalError } from "../core/errors";
import { STORAGE_PRESIGNED_EXPIRY_SECONDS } from "./constants";

export class StorageService {
  private client: Minio.Client;
  private bucket: string;

  constructor() {
    this.bucket = env.MINIO_BUCKET;
    this.client = new Minio.Client({
      endPoint: env.MINIO_ENDPOINT,
      port: env.MINIO_PORT,
      useSSL: env.MINIO_USE_SSL,
      accessKey: env.MINIO_ACCESS_KEY,
      secretKey: env.MINIO_SECRET_KEY,
    });

    this.initBucket();
  }

  private async initBucket() {
    try {
      const exists = await this.client.bucketExists(this.bucket);
      if (!exists) {
        await this.client.makeBucket(this.bucket, "us-east-1");

        const policy = {
          Version: "2012-10-17",
          Statement: [
            {
              Effect: "Allow",
              Principal: { AWS: ["*"] },
              Action: ["s3:GetObject"],
              Resource: [`arn:aws:s3:::${this.bucket}/*`],
            },
          ],
        };

        await this.client.setBucketPolicy(this.bucket, JSON.stringify(policy));
      }
    } catch (error) {
      console.error("MinIO bucket initialization failed:", error);
    }
  }

  async upload(
    file: Buffer,
    filename: string,
    folder: string = "uploads",
    contentType?: string
  ): Promise<string> {
    try {
      const ext = filename.split(".").pop();
      const objectName = `${folder}/${filename}`;
      const type = contentType || this.detectContentType(ext || "");

      await this.client.putObject(this.bucket, objectName, file, file.length, {
        "Content-Type": type,
      });

      return this.getPublicUrl(objectName);
    } catch (error) {
      console.error("File upload failed:", error);
      throw new InternalError("Failed to upload file");
    }
  }

  async delete(urlOrObjectName: string): Promise<void> {
    try {
      const objectName = urlOrObjectName.includes("://")
        ? this.extractObjectName(urlOrObjectName)
        : urlOrObjectName;

      if (objectName) {
        await this.client.removeObject(this.bucket, objectName);
      }
    } catch (error) {
      console.error("File deletion failed:", error);
      throw new InternalError("Failed to delete file");
    }
  }

  async getPresignedUrl(
    objectName: string,
    expirySeconds: number = STORAGE_PRESIGNED_EXPIRY_SECONDS
  ): Promise<string> {
    try {
      return await this.client.presignedGetObject(
        this.bucket,
        objectName,
        expirySeconds
      );
    } catch (error) {
      console.error("Failed to generate presigned URL:", error);
      throw new InternalError("Failed to generate download URL");
    }
  }

  getPublicUrl(objectName: string): string {
    return `${env.MINIO_PUBLIC_URL}/${this.bucket}/${objectName}`;
  }

  private detectContentType(ext: string): string {
    const types: Record<string, string> = {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      gif: "image/gif",
      webp: "image/webp",
      svg: "image/svg+xml",
      pdf: "application/pdf",
    };
    return types[ext.toLowerCase()] || "application/octet-stream";
  }

  private extractObjectName(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const bucketPrefix = `/${this.bucket}/`;
      return urlObj.pathname.startsWith(bucketPrefix)
        ? urlObj.pathname.substring(bucketPrefix.length)
        : null;
    } catch {
      return null;
    }
  }
}

export const storageService = new StorageService();
