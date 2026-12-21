import { neon } from "@neondatabase/serverless";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class DatabaseConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "DatabaseConfigError";
    this.statusCode = 503;
  }
}

export function isValidUuid(value) {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

export function getSql() {
  const url = process.env.DATABASE_URL ? process.env.DATABASE_URL.trim() : "";

  if (
    !url ||
    url === "your_neon_database_url" ||
    (!url.startsWith("postgres://") && !url.startsWith("postgresql://"))
  ) {
    throw new DatabaseConfigError(
      "Database is not configured. Add a valid Neon DATABASE_URL to your .env.local file."
    );
  }

  return neon(url);
}

export function formatDatabaseError(error) {
  if (error instanceof DatabaseConfigError) {
    return {
      statusCode: error.statusCode,
      message: error.message,
    };
  }

  if (error && error.code === "42P01") {
    return {
      statusCode: 503,
      message:
        "The scenarios table does not exist yet. Run sql/schema.sql in the Neon SQL Editor.",
    };
  }

  return {
    statusCode: 500,
    message:
      "Unable to complete the database request. Check your Neon DATABASE_URL and network connection.",
  };
}

export async function createScenario({
  name,
  workload,
  recommendation,
  cost_estimate,
  elasticity_result,
}) {
  const sql = getSql();
  const workloadJson = JSON.stringify(workload);
  const recommendationJson = recommendation
    ? JSON.stringify(recommendation)
    : null;
  const costEstimateJson = JSON.stringify(cost_estimate);
  const elasticityJson = elasticity_result
    ? JSON.stringify(elasticity_result)
    : null;

  const rows = await sql`
    INSERT INTO scenarios (
      name,
      workload,
      recommendation,
      cost_estimate,
      elasticity_result
    )
    VALUES (
      ${name},
      ${workloadJson}::jsonb,
      ${recommendationJson}::jsonb,
      ${costEstimateJson}::jsonb,
      ${elasticityJson}::jsonb
    )
    RETURNING id, name, workload, recommendation, cost_estimate, elasticity_result, created_at
  `;

  return rows[0];
}

export async function listScenarios() {
  const sql = getSql();
  const rows = await sql`
    SELECT
      id,
      name,
      created_at,
      workload->>'workloadName' AS workload_name,
      workload->>'expectedUsers' AS expected_users,
      cost_estimate->'workload'->>'peakTraffic' AS peak_traffic,
      recommendation->>'serviceModel' AS recommended_service_model,
      recommendation->>'deploymentModel' AS recommended_deployment_model,
      cost_estimate->'cheapestOption'->>'label' AS cheapest_option_label,
      cost_estimate->'cheapestOption'->>'totalMonthlyCost' AS estimated_monthly_cost
    FROM scenarios
    ORDER BY created_at DESC
  `;

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    created_at: row.created_at,
    workload_name: row.workload_name || "Unnamed workload",
    expected_users: row.expected_users ? Number(row.expected_users) : 0,
    peak_traffic: row.peak_traffic ? Number(row.peak_traffic) : 0,
    recommended_service_model: row.recommended_service_model || null,
    recommended_deployment_model: row.recommended_deployment_model || null,
    cheapest_option_label: row.cheapest_option_label || null,
    estimated_monthly_cost: row.estimated_monthly_cost
      ? Number(row.estimated_monthly_cost)
      : null,
  }));
}

export async function getScenarioById(id) {
  const sql = getSql();
  const rows = await sql`
    SELECT
      id,
      name,
      workload,
      recommendation,
      cost_estimate,
      elasticity_result,
      created_at
    FROM scenarios
    WHERE id = ${id}::uuid
    LIMIT 1
  `;

  return rows[0] || null;
}

export async function deleteScenarioById(id) {
  const sql = getSql();
  const rows = await sql`
    DELETE FROM scenarios
    WHERE id = ${id}::uuid
    RETURNING id
  `;

  return rows[0] || null;
}

export async function getScenariosByIds(firstId, secondId) {
  const sql = getSql();
  const rows = await sql`
    SELECT
      id,
      name,
      workload,
      recommendation,
      cost_estimate,
      elasticity_result,
      created_at
    FROM scenarios
    WHERE id IN (${firstId}::uuid, ${secondId}::uuid)
  `;

  const byId = new Map(rows.map((row) => [row.id, row]));
  return {
    first: byId.get(firstId) || null,
    second: byId.get(secondId) || null,
  };
}
