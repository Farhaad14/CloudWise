import { connection, NextResponse } from "next/server";
import { validateCostInput } from "@/lib/costCalculator";
import {
  createScenario,
  formatDatabaseError,
  listScenarios,
} from "@/lib/db";

function validateScenarioPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a JSON object.";
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return "Scenario name is required.";
  }
  if (name.length > 120) {
    return "Scenario name must be 120 characters or fewer.";
  }

  const workloadCheck = validateCostInput(body.workload);
  if (!workloadCheck.valid) {
    return "Workload data is incomplete or invalid.";
  }

  const costEstimate = body.cost_estimate;
  if (
    !costEstimate ||
    typeof costEstimate !== "object" ||
    !Array.isArray(costEstimate.options) ||
    costEstimate.options.length !== 5 ||
    !costEstimate.cheapestOption ||
    typeof costEstimate.cheapestOption.totalMonthlyCost !== "number"
  ) {
    return "Complete cost estimate data is required before saving.";
  }

  if (body.recommendation !== null && body.recommendation !== undefined) {
    const rec = body.recommendation;
    if (
      typeof rec !== "object" ||
      typeof rec.serviceModel !== "string" ||
      typeof rec.deploymentModel !== "string"
    ) {
      return "Recommendation payload is invalid.";
    }
  }

  if (body.elasticity_result !== null && body.elasticity_result !== undefined) {
    const sim = body.elasticity_result;
    if (
      typeof sim !== "object" ||
      !Array.isArray(sim.hourlyResults) ||
      sim.hourlyResults.length !== 24
    ) {
      return "Elasticity simulation result must include 24 hourly records.";
    }
  }

  return null;
}

export async function GET() {
  await connection();

  try {
    const scenarios = await listScenarios();
    return NextResponse.json({ status: "ok", scenarios }, { status: 200 });
  } catch (error) {
    const dbError = formatDatabaseError(error);
    return NextResponse.json(
      { status: "error", message: dbError.message },
      { status: dbError.statusCode }
    );
  }
}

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

  const validationError = validateScenarioPayload(body);
  if (validationError) {
    return NextResponse.json(
      { status: "error", message: validationError },
      { status: 400 }
    );
  }

  try {
    const scenario = await createScenario({
      name: body.name.trim(),
      workload: body.workload,
      recommendation: body.recommendation || null,
      cost_estimate: body.cost_estimate,
      elasticity_result: body.elasticity_result || null,
    });

    return NextResponse.json({ status: "ok", scenario }, { status: 201 });
  } catch (error) {
    const dbError = formatDatabaseError(error);
    return NextResponse.json(
      { status: "error", message: dbError.message },
      { status: dbError.statusCode }
    );
  }
}
