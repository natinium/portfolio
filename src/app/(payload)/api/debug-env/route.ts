// TEMPORARY debug route (removed after diagnosis): shows only which env var names
// reach the serverless runtime, never their values.
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const boolEnv = (name: string) => ({
  set: Boolean(process.env[name]),
  length: process.env[name]?.length ?? 0,
});

export async function GET() {
  return NextResponse.json({
    runtime: process.env.NEXT_RUNTIME ?? null,
    vercelEnv: process.env.VERCEL_ENV ?? null,
    S3_BUCKET: boolEnv("S3_BUCKET"),
    S3_ACCESS_KEY_ID: boolEnv("S3_ACCESS_KEY_ID"),
    S3_SECRET_ACCESS_KEY: boolEnv("S3_SECRET_ACCESS_KEY"),
    S3_ENDPOINT: boolEnv("S3_ENDPOINT"),
    PAYLOAD_SECRET: boolEnv("PAYLOAD_SECRET"),
    DATABASE_URI: boolEnv("DATABASE_URI"),
  });
}
