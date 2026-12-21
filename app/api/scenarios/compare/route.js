import { NextResponse } from "next/server";
import {
  formatDatabaseError,
  getScenariosByIds,
  isValidUuid,
} from "@/lib/db";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { status: "error", message: "Invalid or missing JSON request body." },
      { status: 400 }
    );
  }

  const ids = body && Array.isArray(body.ids) ? body.ids : null;
  if (!ids || ids.length !== 2) {
    return NextResponse.json(
      {
        status: "error",
        message: "Exactly two scenario IDs are required for comparison.",
      },
      { status: 400 }
    );
  }

  const firstId = typeof ids[0] === "string" ? ids[0].trim() : "";
  const secondId = typeof ids[1] === "string" ? ids[1].trim() : "";

  if (!isValidUuid(firstId) || !isValidUuid(secondId)) {
    return NextResponse.json(
      { status: "error", message: "Both scenario IDs must be valid UUIDs." },
      { status: 400 }
    );
  }

  if (firstId === secondId) {
    return NextResponse.json(
      {
        status: "error",
        message: "Please select two different scenarios to compare.",
      },
      { status: 400 }
    );
  }

  try {
    const { first, second } = await getScenariosByIds(firstId, secondId);
    const missingIds = [];
    if (!first) missingIds.push(firstId);
    if (!second) missingIds.push(secondId);

    if (missingIds.length > 0) {
      return NextResponse.json(
        {
          status: "error",
          message: `Scenario not found for ID: ${missingIds.join(", ")}.`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        status: "ok",
        scenarios: [first, second],
      },
      { status: 200 }
    );
  } catch (error) {
    const dbError = formatDatabaseError(error);
    return NextResponse.json(
      { status: "error", message: dbError.message },
      { status: dbError.statusCode }
    );
  }
}
