import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

const MAX_DESCRIPTION_LENGTH = 2000;
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

const ALLOWED_APP_TYPES = new Set(["custom", "ready-made"]);
const ALLOWED_YES_NO = new Set(["yes", "no"]);
const ALLOWED_DATA_LOCATIONS = new Set([
  "public-ok",
  "all-on-campus",
  "sensitive-on-campus",
]);
const ALLOWED_TRAFFIC_PATTERNS = new Set(["college-erp", "food-delivery"]);

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    workloadName: { type: Type.STRING, nullable: true },
    applicationType: {
      type: Type.STRING,
      nullable: true,
      enum: ["custom", "ready-made"],
    },
    expectedUsers: { type: Type.INTEGER, nullable: true },
    storageGB: { type: Type.NUMBER, nullable: true },
    transferOutGB: { type: Type.NUMBER, nullable: true },
    osControl: {
      type: Type.STRING,
      nullable: true,
      enum: ["yes", "no"],
    },
    dataLocation: {
      type: Type.STRING,
      nullable: true,
      enum: ["public-ok", "all-on-campus", "sensitive-on-campus"],
    },
    sharedMultiOrg: {
      type: Type.STRING,
      nullable: true,
      enum: ["yes", "no"],
    },
    trafficPattern: {
      type: Type.STRING,
      nullable: true,
      enum: ["college-erp", "food-delivery"],
    },
    trafficNote: { type: Type.STRING, nullable: true },
  },
  required: [
    "workloadName",
    "applicationType",
    "expectedUsers",
    "storageGB",
    "transferOutGB",
    "osControl",
    "dataLocation",
    "sharedMultiOrg",
    "trafficPattern",
    "trafficNote",
  ],
};

const SYSTEM_INSTRUCTION = `You extract cloud workload form fields from a user's plain English description for CloudWise.

Follow these strict rules:
1. Extract only facts explicitly stated or unmistakably implied by the user description.
2. Never invent or guess missing values. Return null for any field that is not clearly stated.
3. workloadName: Short descriptive name if given or clearly named (for example "College ERP", "Food Delivery App"). Return null if the description is too vague.
4. applicationType: "custom" if the user says they want to build, develop, or create their own app/system. "ready-made" if they want existing, off-the-shelf, or ready-made software. Otherwise null.
5. expectedUsers: Positive integer user/student/customer count only when explicitly stated. Otherwise null.
6. storageGB: Non-negative number in GB only when storage is explicitly mentioned (convert TB to GB by multiplying by 1000). Otherwise null.
7. transferOutGB: Non-negative number in GB for monthly data transfer/bandwidth out only when explicitly mentioned (convert TB to GB by multiplying by 1000). Otherwise null.
8. osControl: "yes" only if the user explicitly mentions needing operating system control, root/admin OS access, or managing OS/VMs directly. "no" only if they explicitly say they do not need OS control or want a managed service. Otherwise null.
9. dataLocation:
   - "all-on-campus" only if all data must stay on campus / on-premise / inside their own servers.
   - "sensitive-on-campus" only if only sensitive/private data must stay on campus while other parts can use the public cloud.
   - "public-ok" only if the user explicitly says public cloud is acceptable or there are no location restrictions.
   - Otherwise null.
10. sharedMultiOrg: "yes" only if the user explicitly says infrastructure is shared by multiple organisations/colleges/institutions with common requirements. "no" only if they explicitly say it is dedicated to a single organisation. Otherwise null.
11. trafficPattern: Map only to an existing template when it clearly fits:
   - "college-erp": academic/college/school/ERP/campus daytime morning-to-afternoon traffic.
   - "food-delivery": food ordering/delivery/restaurant app with lunch and evening peaks.
   - Otherwise null. Never invent custom hourly traffic numbers.
12. trafficNote: Brief one-sentence note explaining why a template was suggested or asking the user to select/enter a traffic pattern when trafficPattern is null.`;

function sanitizeString(value, allowedSet) {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  if (allowedSet && !allowedSet.has(trimmed)) {
    return null;
  }
  return trimmed;
}

function sanitizeNumber(value, { integerOnly = false, min = 0 } = {}) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num < min) {
    return null;
  }
  if (integerOnly && !Number.isInteger(num)) {
    return null;
  }
  return num;
}

function buildSanitizedResult(raw) {
  const workload = {
    workloadName: sanitizeString(raw?.workloadName),
    applicationType: sanitizeString(raw?.applicationType, ALLOWED_APP_TYPES),
    expectedUsers: sanitizeNumber(raw?.expectedUsers, {
      integerOnly: true,
      min: 1,
    }),
    storageGB: sanitizeNumber(raw?.storageGB, { min: 0 }),
    transferOutGB: sanitizeNumber(raw?.transferOutGB, { min: 0 }),
    osControl: sanitizeString(raw?.osControl, ALLOWED_YES_NO),
    dataLocation: sanitizeString(raw?.dataLocation, ALLOWED_DATA_LOCATIONS),
    sharedMultiOrg: sanitizeString(raw?.sharedMultiOrg, ALLOWED_YES_NO),
    trafficPattern: sanitizeString(
      raw?.trafficPattern,
      ALLOWED_TRAFFIC_PATTERNS
    ),
  };

  const generatedFields = [];
  const missingFields = [];

  for (const [key, value] of Object.entries(workload)) {
    if (value !== null) {
      generatedFields.push(key);
    } else {
      missingFields.push(key);
    }
  }

  const trafficNote =
    sanitizeString(raw?.trafficNote) ||
    (workload.trafficPattern
      ? "Matched to a close traffic template. Review the 24 hourly values before continuing."
      : "Please select a traffic template or enter your own 24 hourly traffic values.");

  return {
    workload,
    generatedFields,
    missingFields,
    trafficNote,
  };
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_json", message: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const description =
    typeof body?.description === "string" ? body.description.trim() : "";

  if (!description) {
    return NextResponse.json(
      {
        error: "empty_description",
        message: "Please describe your application first.",
      },
      { status: 400 }
    );
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return NextResponse.json(
      {
        error: "description_too_long",
        message: `Please keep your description under ${MAX_DESCRIPTION_LENGTH} characters.`,
      },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return NextResponse.json(
      {
        error: "missing_api_key",
        message: "Gemini API key is not configured.",
      },
      { status: 503 }
    );
  }

  const model =
    (process.env.GEMINI_MODEL && process.env.GEMINI_MODEL.trim()) ||
    DEFAULT_GEMINI_MODEL;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: description,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0,
      },
    });

    const responseText = response?.text;
    if (!responseText) {
      return NextResponse.json(
        {
          error: "empty_response",
          message: "We could not understand your description. Please try again.",
        },
        { status: 502 }
      );
    }

    let parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        {
          error: "invalid_ai_json",
          message: "We could not understand your description. Please try again.",
        },
        { status: 502 }
      );
    }

    const sanitized = buildSanitizedResult(parsed);
    return NextResponse.json(sanitized, { status: 200 });
  } catch (error) {
    const status = error?.status || error?.statusCode || 500;
    if (status === 429) {
      return NextResponse.json(
        {
          error: "rate_limited",
          message:
            "Too many requests right now. Please wait a moment and try again.",
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      {
        error: "ai_error",
        message: "We could not understand your description. Please try again.",
      },
      { status: 502 }
    );
  }
}
