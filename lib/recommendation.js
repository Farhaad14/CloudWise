// Deterministic recommendation engine for CloudWise (Step 3).
// Evaluates workload inputs to recommend a cloud service model and deployment model.

const APPLICATION_TYPE_LABELS = {
  custom: "Custom application",
  "ready-made": "Ready-made software",
};

const DATA_LOCATION_LABELS = {
  "public-ok": "No campus restriction (Public cloud acceptable)",
  "all-on-campus": "All data must remain on campus",
  "sensitive-on-campus": "Only sensitive data must remain on campus",
};

const TRAFFIC_PATTERN_LABELS = {
  "college-erp": "College ERP",
  "food-delivery": "Food Delivery",
  custom: "Custom Traffic",
};

function parseNonNegativeNumber(value) {
  if (value === "" || value === null || value === undefined) {
    return null;
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    return null;
  }
  return num;
}

export function validateWorkloadInput(input) {
  const errors = {};

  const workloadName =
    typeof input.workloadName === "string" ? input.workloadName.trim() : "";
  if (!workloadName) {
    errors.workloadName = "Please enter a workload name.";
  }

  if (
    input.applicationType !== "custom" &&
    input.applicationType !== "ready-made"
  ) {
    errors.applicationType = "Please select an application type.";
  }

  const expectedUsersRaw =
    input.expectedUsers === "" || input.expectedUsers === null
      ? NaN
      : Number(input.expectedUsers);
  if (!Number.isInteger(expectedUsersRaw) || expectedUsersRaw <= 0) {
    errors.expectedUsers = "Expected users must be a positive whole number.";
  }

  const hourlyInput = Array.isArray(input.hourlyTraffic)
    ? input.hourlyTraffic
    : [];
  const normalizedTraffic = [];
  if (hourlyInput.length !== 24) {
    errors.hourlyTraffic =
      "Traffic data must contain exactly 24 hourly values (hour 00 to hour 23).";
  } else {
    for (let hour = 0; hour < 24; hour += 1) {
      const parsed = parseNonNegativeNumber(hourlyInput[hour]);
      if (parsed === null) {
        errors.hourlyTraffic =
          "All 24 hourly traffic values must be valid non-negative numbers.";
        break;
      }
      normalizedTraffic.push(parsed);
    }
  }

  const storageGB = parseNonNegativeNumber(input.storageGB);
  if (storageGB === null) {
    errors.storageGB = "Storage required must be a non-negative number in GB.";
  }

  const transferOutGB = parseNonNegativeNumber(input.transferOutGB);
  if (transferOutGB === null) {
    errors.transferOutGB =
      "Monthly data transfer out must be a non-negative number in GB.";
  }

  if (input.osControl !== "yes" && input.osControl !== "no") {
    errors.osControl =
      "Please specify whether operating system level control is required.";
  }

  if (
    input.dataLocation !== "public-ok" &&
    input.dataLocation !== "all-on-campus" &&
    input.dataLocation !== "sensitive-on-campus"
  ) {
    errors.dataLocation = "Please select a data storage location requirement.";
  }

  if (input.sharedMultiOrg !== "yes" && input.sharedMultiOrg !== "no") {
    errors.sharedMultiOrg =
      "Please specify whether infrastructure is shared across multiple organisations.";
  }

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    errors,
    normalized: valid
      ? {
          workloadName,
          applicationType: input.applicationType,
          expectedUsers: expectedUsersRaw,
          trafficPattern: input.trafficPattern || "custom",
          hourlyTraffic: normalizedTraffic,
          storageGB,
          transferOutGB,
          osControl: input.osControl,
          dataLocation: input.dataLocation,
          sharedMultiOrg: input.sharedMultiOrg,
        }
      : null,
  };
}

function recommendServiceModel(workload) {
  const { workloadName, applicationType, osControl, expectedUsers } = workload;

  if (applicationType === "ready-made") {
    return {
      serviceModel: "SaaS",
      serviceExplanation: `${workloadName} uses ready-made software for ${expectedUsers.toLocaleString("en-IN")} expected users. Software as a Service (SaaS) delivers a complete, vendor-managed application without requiring you to build, host or maintain servers and runtime environments.`,
      serviceFactors: [
        "Application Type is set to Ready-made software (Rule 1).",
        osControl === "yes"
          ? "Ready-made software rule takes priority over OS-level control preference."
          : "No operating system level control is required.",
        `Supports ${expectedUsers.toLocaleString("en-IN")} expected users without custom infrastructure setup.`,
      ],
    };
  }

  if (osControl === "yes") {
    return {
      serviceModel: "IaaS",
      serviceExplanation: `${workloadName} is a custom application that requires operating system level control. Infrastructure as a Service (IaaS) provides virtual machines with full OS, networking and runtime control so your team can configure the environment directly.`,
      serviceFactors: [
        "Application Type is set to Custom application.",
        "Operating system level control is required (Rule 2).",
        `Provides dedicated compute control for ${workload.storageGB} GB storage and ${workload.transferOutGB} GB monthly outbound transfer.`,
      ],
    };
  }

  return {
    serviceModel: "PaaS",
    serviceExplanation: `${workloadName} is a custom application that does not require operating system level access. Platform as a Service (PaaS) lets you deploy and scale your application code directly while the provider manages the underlying OS, patching and runtime.`,
    serviceFactors: [
      "Application Type is set to Custom application.",
      "Operating system level control is not required (Rule 3).",
      "Reduces operational overhead while supporting custom application deployment.",
    ],
  };
}

function recommendDeploymentModel(workload) {
  const { workloadName, sharedMultiOrg, dataLocation } = workload;

  if (sharedMultiOrg === "yes") {
    return {
      deploymentModel: "Community Cloud",
      deploymentExplanation: `Because ${workloadName} uses infrastructure shared by multiple organisations with common requirements, Community Cloud is recommended. It enables participating organisations to pool resources and align on shared compliance, governance and operational standards.`,
      deploymentFactors: [
        "Multi-organisation shared infrastructure is enabled (Priority Rule 1).",
        `Data location preference recorded as: ${DATA_LOCATION_LABELS[dataLocation]}.`,
        "Community Cloud takes precedence whenever common multi-organisation infrastructure is required.",
      ],
    };
  }

  if (dataLocation === "all-on-campus") {
    return {
      deploymentModel: "Private Cloud",
      deploymentExplanation: `Because all data for ${workloadName} must remain on campus, Private Cloud is recommended. Running dedicated cloud infrastructure on campus ensures full physical control, local data residency and strict internal security boundaries.`,
      deploymentFactors: [
        "Multi-organisation sharing is not required.",
        "All data must remain on campus (Priority Rule 2).",
        `Ensures ${workload.storageGB} GB of workload storage stays inside campus infrastructure.`,
      ],
    };
  }

  if (dataLocation === "sensitive-on-campus") {
    return {
      deploymentModel: "Hybrid Cloud",
      deploymentExplanation: `${workloadName} requires only sensitive data to remain on campus while other components can run off-site. Hybrid Cloud keeps sensitive datasets in local private infrastructure while leveraging public cloud capacity for general application workloads.`,
      deploymentFactors: [
        "Multi-organisation sharing is not required.",
        "Only sensitive data must remain on campus (Priority Rule 3).",
        "Balances local data protection with flexible public cloud scalability.",
      ],
    };
  }

  return {
    deploymentModel: "Public Cloud",
    deploymentExplanation: `${workloadName} has no campus data restrictions and is not shared across multiple partner organisations. Public Cloud is recommended for fast provisioning, elastic capacity and zero on-campus hardware management.`,
    deploymentFactors: [
      "Multi-organisation sharing is not required.",
      "No campus data residency restrictions apply (Priority Rule 4).",
      `Well suited for handling ${workload.transferOutGB} GB monthly outbound transfer on managed cloud networks.`,
    ],
  };
}

export function generateRecommendation(input) {
  const validation = validateWorkloadInput(input);
  if (!validation.valid) {
    throw new Error("Cannot generate recommendation from invalid workload input.");
  }

  const workload = validation.normalized;
  const serviceResult = recommendServiceModel(workload);
  const deploymentResult = recommendDeploymentModel(workload);

  const peakTraffic = Math.max(...workload.hourlyTraffic);
  const totalTraffic = workload.hourlyTraffic.reduce((sum, val) => sum + val, 0);
  const averageTraffic = Number((totalTraffic / 24).toFixed(1));

  return {
    ...serviceResult,
    ...deploymentResult,
    workloadSummary: {
      workloadName: workload.workloadName,
      applicationTypeLabel: APPLICATION_TYPE_LABELS[workload.applicationType],
      expectedUsers: workload.expectedUsers,
      trafficPatternLabel: TRAFFIC_PATTERN_LABELS[workload.trafficPattern] || "Custom Traffic",
      peakTraffic,
      averageTraffic,
      storageGB: workload.storageGB,
      transferOutGB: workload.transferOutGB,
      osControlLabel: workload.osControl === "yes" ? "Yes" : "No",
      dataLocationLabel: DATA_LOCATION_LABELS[workload.dataLocation],
      sharedMultiOrgLabel: workload.sharedMultiOrg === "yes" ? "Yes" : "No",
    },
  };
}
