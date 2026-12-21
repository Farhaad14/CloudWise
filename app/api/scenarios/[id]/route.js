import { connection, NextResponse } from "next/server";
import {
  deleteScenarioById,
  formatDatabaseError,
  getScenarioById,
  isValidUuid,
} from "@/lib/db";

export async function GET(_request, { params }) {
  await connection();
  const { id } = await params;

  if (!isValidUuid(id)) {
    return NextResponse.json(
      { status: "error", message: "Invalid scenario ID format." },
      { status: 400 }
    );
  }

  try {
    const scenario = await getScenarioById(id.trim());
    if (!scenario) {
      return NextResponse.json(
        { status: "error", message: "Scenario not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ status: "ok", scenario }, { status: 200 });
  } catch (error) {
    const dbError = formatDatabaseError(error);
    return NextResponse.json(
      { status: "error", message: dbError.message },
      { status: dbError.statusCode }
    );
  }
}

export async function DELETE(_request, { params }) {
  const { id } = await params;

  if (!isValidUuid(id)) {
    return NextResponse.json(
      { status: "error", message: "Invalid scenario ID format." },
      { status: 400 }
    );
  }

  try {
    const deleted = await deleteScenarioById(id.trim());
    if (!deleted) {
      return NextResponse.json(
        { status: "error", message: "Scenario not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { status: "ok", deletedId: deleted.id },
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
