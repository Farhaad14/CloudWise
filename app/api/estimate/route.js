import { NextResponse } from "next/server";
import {
  calculateMonthlyCosts,
  validateCostInput,
} from "@/lib/costCalculator";

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Invalid or missing JSON request body.",
      },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      {
        status: "error",
        message: "Request body must be a JSON object.",
      },
      { status: 400 }
    );
  }

  const validation = validateCostInput(body);
  if (!validation.valid) {
    return NextResponse.json(
      {
        status: "error",
        message: "Workload input validation failed.",
        errors: validation.errors,
      },
      { status: 400 }
    );
  }

  const estimate = calculateMonthlyCosts(validation.normalized);

  return NextResponse.json(
    {
      status: "ok",
      ...estimate,
    },
    { status: 200 }
  );
}
