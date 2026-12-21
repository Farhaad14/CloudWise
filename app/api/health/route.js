import { NextResponse } from "next/server";

// Configure ROLL_NO and COMMIT_SHA in your environment (or .env.local).
// On Vercel, VERCEL_GIT_COMMIT_SHA is automatically provided during deployments.
export async function GET() {
  const rollNo = process.env.ROLL_NO || "2500320100492";
  const commit =
    process.env.COMMIT_SHA ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    "development";

  return NextResponse.json({
    status: "ok",
    roll_no: rollNo,
    problem: 2,
    commit,
  });
}
