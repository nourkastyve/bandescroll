import { Client } from "minio";

const globalForMinio = globalThis as unknown as { minio: Client | undefined };

export function getMinio(): Client {
  if (globalForMinio.minio) return globalForMinio.minio;
  const client = new Client({
    endPoint: process.env.MINIO_ENDPOINT || "localhost",
    port: Number(process.env.MINIO_PORT || "9000"),
    useSSL: process.env.MINIO_USE_SSL === "true",
    accessKey: process.env.MINIO_ACCESS_KEY || "minioadmin",
    secretKey: process.env.MINIO_SECRET_KEY || "minioadmin",
  });
  globalForMinio.minio = client;
  return client;
}

export const BUCKET_PUBLIC = process.env.MINIO_BUCKET_PUBLIC || "campus-public";
export const BUCKET_PRIVATE = process.env.MINIO_BUCKET_PRIVATE || "campus-private";

export async function ensureBuckets() {
  const minio = getMinio();
  for (const bucket of [BUCKET_PUBLIC, BUCKET_PRIVATE]) {
    const exists = await minio.bucketExists(bucket).catch(() => false);
    if (!exists) await minio.makeBucket(bucket);
  }
  // public read for public bucket
  const policy = JSON.stringify({
    Version: "2012-10-17",
    Statement: [
      { Effect: "Allow", Principal: { AWS: ["*"] }, Action: ["s3:GetObject"], Resource: [`arn:aws:s3:::${BUCKET_PUBLIC}/*`] },
    ],
  });
  await minio.setBucketPolicy(BUCKET_PUBLIC, policy).catch(() => {});
}

export function publicObjectUrl(objectKey: string): string {
  const base = (process.env.MINIO_PUBLIC_URL || "http://localhost:9000").replace(/\/$/, "");
  return `${base}/${BUCKET_PUBLIC}/${objectKey}`;
}

export async function presignedGetObject(objectKey: string, bucket = BUCKET_PRIVATE, expirySeconds = 300) {
  return getMinio().presignedGetObject(bucket, objectKey, expirySeconds);
}
