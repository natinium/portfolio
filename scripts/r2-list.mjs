import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
  forcePathStyle: true,
});
const res = await s3.send(new ListObjectsV2Command({ Bucket: process.env.S3_BUCKET }));
console.log(
  "objects in bucket:",
  (res.Contents ?? []).map((o) => `${o.Key} (${o.Size}b)`).join(", ") || "(none)",
);
