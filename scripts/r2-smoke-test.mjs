/**
 * R2 smoke test: PUT → HEAD → DELETE a test object in portfolio-media.
 */
import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const cfg = {
  region: "auto",
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
  forcePathStyle: true,
};

const s3 = new S3Client(cfg);
const Key = `__smoke-test/payload-r2-check-${Date.now()}.txt`;
const Body = "R2 wiring check from portfolio build pipeline.";

const bucket = process.env.S3_BUCKET;
console.log("bucket:", bucket);
console.log("endpoint:", process.env.S3_ENDPOINT);

await s3.send(new PutObjectCommand({ Bucket: bucket, Key, Body, ContentType: "text/plain" }));
console.log("PUT ok:", Key);

const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key }));
console.log("HEAD ok — size:", head.ContentLength, "etag:", head.ETag);

await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key }));
console.log("DELETE ok — smoke test passed");
