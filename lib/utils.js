// Shared utility helpers kept minimal and reusable.

import { getTemplateTraffic } from "./trafficTemplates.js";

const WORKLOAD_DRAFT_KEY = "cloudwise_workload_draft";
const ELASTICITY_DRAFT_KEY = "cloudwise_elasticity_draft";
const SAVED_DRAFT_SIGNATURE_KEY = "cloudwise_saved_draft_signature";

export const DEFAULT_WORKLOAD_DRAFT = {
  workloadName: "",
  applicationType: "",
  expectedUsers: "",
  trafficPattern: "",
  hourlyTraffic: Array(24).fill(""),
  storageGB: "",
  transferOutGB: "",
  osControl: "",
  dataLocation: "",
  sharedMultiOrg: "",
};

/**
 * Formats a numeric value as Indian Rupees (INR).
 * Defaults to 2 decimal places for consistent cost display.
 */
export function formatINR(amount, fractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
}

/**
 * Joins truthy CSS class names into a single string.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

/**
 * Checks whether a workload draft contains user-entered data.
 */
export function hasActiveWorkloadDraft(draft) {
  if (!draft || typeof draft !== "object") {
    return false;
  }

  const hasText =
    (typeof draft.workloadName === "string" && draft.workloadName.trim() !== "") ||
    draft.applicationType !== "" ||
    draft.expectedUsers !== "" ||
    draft.storageGB !== "" ||
    draft.transferOutGB !== "" ||
    draft.osControl !== "" ||
    draft.dataLocation !== "" ||
    draft.sharedMultiOrg !== "" ||
    draft.trafficPattern !== "";

  const hasHourlyValues =
    Array.isArray(draft.hourlyTraffic) &&
    draft.hourlyTraffic.some((val) => val !== "" && val !== null && val !== undefined);

  return hasText || hasHourlyValues;
}

/**
 * Loads temporary client-side workload draft from localStorage.
 */
export function loadWorkloadDraft() {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(WORKLOAD_DRAFT_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    return {
      ...DEFAULT_WORKLOAD_DRAFT,
      ...parsed,
      hourlyTraffic:
        Array.isArray(parsed.hourlyTraffic) && parsed.hourlyTraffic.length === 24
          ? parsed.hourlyTraffic
          : parsed.trafficPattern
          ? getTemplateTraffic(parsed.trafficPattern)
          : Array(24).fill(""),
    };
  } catch {
    return null;
  }
}

/**
 * Saves temporary client-side workload draft to localStorage.
 */
export function saveWorkloadDraft(workload) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(WORKLOAD_DRAFT_KEY, JSON.stringify(workload));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

/**
 * Clears temporary draft data when starting a fresh scenario.
 */
export function clearWorkloadDraft() {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(WORKLOAD_DRAFT_KEY);
    window.localStorage.removeItem(ELASTICITY_DRAFT_KEY);
    window.localStorage.removeItem(SAVED_DRAFT_SIGNATURE_KEY);
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

/**
 * Records a signature of the workload that was saved to Neon PostgreSQL.
 */
export function markDraftSaved(workload) {
  if (typeof window === "undefined" || !workload) {
    return;
  }
  try {
    window.localStorage.setItem(
      SAVED_DRAFT_SIGNATURE_KEY,
      JSON.stringify(workload)
    );
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

/**
 * Returns true if the current draft has user data that has not yet been saved.
 */
export function isDraftUnsaved(draft) {
  if (typeof window === "undefined" || !hasActiveWorkloadDraft(draft)) {
    return false;
  }
  try {
    const savedSig = window.localStorage.getItem(SAVED_DRAFT_SIGNATURE_KEY);
    if (!savedSig) {
      return true;
    }
    return savedSig !== JSON.stringify(draft);
  } catch {
    return true;
  }
}

/**
 * Saves temporary elasticity simulation result alongside its traffic signature.
 */
export function saveElasticityDraft(hourlyTraffic, result) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(
      ELASTICITY_DRAFT_KEY,
      JSON.stringify({
        trafficKey: JSON.stringify(hourlyTraffic.map(Number)),
        result,
      })
    );
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

/**
 * Loads temporary elasticity result if it matches the provided 24-hour traffic curve.
 */
export function loadMatchingElasticityDraft(hourlyTraffic) {
  if (typeof window === "undefined" || !Array.isArray(hourlyTraffic)) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(ELASTICITY_DRAFT_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    const currentKey = JSON.stringify(hourlyTraffic.map(Number));
    if (parsed && parsed.trafficKey === currentKey && parsed.result) {
      return parsed.result;
    }
    return null;
  } catch {
    return null;
  }
}
