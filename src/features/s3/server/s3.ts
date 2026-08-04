import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const REGION = process.env.AWS_REGION
const BUCKET = process.env.S3_BUCKET_NAME
const ENDPOINT = process.env.S3_ENDPOINT // set this for MinIO / any non-AWS S3-compatible service

if (!REGION || !BUCKET) {
  throw new Error(
    'Missing AWS_REGION or S3_BUCKET_NAME environment variables. Check your .env file.',
  )
}

export const s3 = new S3Client({
  region: REGION,
  ...(ENDPOINT && {
    endpoint: ENDPOINT,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  }),
})
export const BUCKET_NAME = BUCKET

/**
 * Generates a short-lived presigned URL the client can PUT a file to directly,
 * so image bytes never pass through our server.
 */
export async function getPresignedUploadUrl(key: string, mimeType: string) {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    ContentType: mimeType,
  })

  return getSignedUrl(s3, command, { expiresIn: 60 * 5 }) // 5 minutes
}

/**
 * Deterministic public URL for an object, since the bucket/prefix is public-read.
 * Swap this out for your CDN's domain if you put one in front of the bucket.
 */
export function getPublicUrl(key: string): string {
  const base = process.env.S3_PUBLIC_BASE_URL
  if (base) {
    return `${base.replace(/\/$/, '')}/${key}`
  }
  return `https://${BUCKET_NAME}.s3.${REGION}.amazonaws.com/${key}`
}

export function buildImageKey(sceneId: string, fileName: string): string {
  const safeName = fileName.replace(/[^a-zA-Z0-9.\-_]/g, '_')
  const unique = crypto.randomUUID()
  return `scenes/${sceneId}/${unique}-${safeName}`
}
