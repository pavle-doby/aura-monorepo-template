import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
  type HeadObjectCommandOutput,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "api/env";

// ponytail: the client is built even without credentials, so the API boots without R2;
// uploads then fail on first use with R2's own error
const client = new S3Client({
  region: "auto",
  endpoint: env.CLOUDFLARE_R2_ENDPOINT,
  credentials: {
    accessKeyId: env.CLOUDFLARE_R2_ACCESS_KEY_ID ?? "",
    secretAccessKey: env.CLOUDFLARE_R2_SECRET_ACCESS_KEY ?? "",
  },
});

const UPLOAD_URL_TTL_SECONDS = 15 * 60;

// Thin wrapper over the R2 bucket (S3 API). Browsers upload straight to R2 with a presigned
// PUT, so files never pass through the API.
export const r2Adapter = {
  /** Creates a short-lived URL for a browser to upload one object directly to R2. */
  createUploadUrl: async (objectKey: string, contentType: string): Promise<string> => {
    return await getSignedUrl(
      client,
      new PutObjectCommand({
        Bucket: env.CLOUDFLARE_R2_BUCKET,
        Key: objectKey,
        ContentType: contentType,
      }),
      { expiresIn: UPLOAD_URL_TTL_SECONDS }
    );
  },

  publicUrl: (objectKey: string): string => {
    const base = (env.CLOUDFLARE_R2_PUBLIC_URL ?? "").replace(/\/$/, "");
    return new URL(objectKey, `${base}/`).toString();
  },

  /** Reads object metadata after upload so the API can verify it before saving the key. */
  headObject: async (objectKey: string): Promise<HeadObjectCommandOutput> => {
    return await client.send(
      new HeadObjectCommand({ Bucket: env.CLOUDFLARE_R2_BUCKET, Key: objectKey })
    );
  },

  /** Permanently removes an object from the bucket. */
  deleteObject: async (objectKey: string): Promise<void> => {
    await client.send(
      new DeleteObjectCommand({ Bucket: env.CLOUDFLARE_R2_BUCKET, Key: objectKey })
    );
  },
};
