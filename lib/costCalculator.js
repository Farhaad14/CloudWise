// Financial cost calculation module for CloudWise (Step 4).
// All rates and capacity values are imported from the central configuration.

import { CONFIG } from "./config.js";

const ON_PREMISE_AMORTISATION_MONTHS = 36;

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

export function validateCostInput(input) {
  const errors = {};

  if (!input || typeof input !== "object") {
    return {
      valid: false,
      errors: { form: "Workload information is missing." },
      normalized: null,
    };
  }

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
      "Traffic curve must contain exactly 24 hourly values (hour 00 to hour 23).";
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

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    errors,
    normalized: valid
      ? {
          workloadName,
          applicationType: input.applicationType,
          expectedUsers: expectedUsersRaw,
          hourlyTraffic: normalizedTraffic,
          storageGB,
          transferOutGB,
          osControl: input.osControl,
        }
      : null,
  };
}

export function calculatePeakTraffic(hourlyTraffic) {
  if (!Array.isArray(hourlyTraffic) || hourlyTraffic.length !== 24) {
    throw new Error(
      "Traffic curve must contain exactly 24 hourly values."
    );
  }

  const numericValues = hourlyTraffic.map((val) => {
    const parsed = parseNonNegativeNumber(val);
    if (parsed === null) {
      throw new Error(
        "All 24 traffic values must be valid non-negative numbers."
      );
    }
    return parsed;
  });

  return Math.max(...numericValues);
}

export function calculateRequiredInstances(peakRequests, instanceCapacity) {
  const effectiveCapacity = instanceCapacity * CONFIG.targetUtilisation;
  return Math.max(
    CONFIG.minInstances,
    Math.ceil(peakRequests / effectiveCapacity)
  );
}

export function evaluateOnDemandIaaS(peakRequests) {
  const vmSizes = [
    {
      key: "smallVM",
      label: "Small VM",
      hourlyRate: CONFIG.rates.smallVM,
      capacity: CONFIG.capacity.smallVM,
    },
    {
      key: "mediumVM",
      label: "Medium VM",
      hourlyRate: CONFIG.rates.mediumVM,
      capacity: CONFIG.capacity.mediumVM,
    },
    {
      key: "largeVM",
      label: "Large VM",
      hourlyRate: CONFIG.rates.largeVM,
      capacity: CONFIG.capacity.largeVM,
    },
  ];

  const candidates = vmSizes.map((vm) => {
    const instances = calculateRequiredInstances(peakRequests, vm.capacity);
    const hourlyComputeCost = instances * vm.hourlyRate;
    const monthlyComputeCost = hourlyComputeCost * CONFIG.hoursPerMonth;

    return {
      ...vm,
      instances,
      hourlyComputeCost,
      monthlyComputeCost,
    };
  });

  const sorted = [...candidates].sort((a, b) => {
    if (a.monthlyComputeCost !== b.monthlyComputeCost) {
      return a.monthlyComputeCost - b.monthlyComputeCost;
    }
    return a.instances - b.instances;
  });

  return {
    selected: sorted[0],
    candidates,
  };
}

export function calculateMonthlyCosts(input) {
  const validation = validateCostInput(input);
  if (!validation.valid) {
    throw new Error("Cannot calculate costs from invalid workload input.");
  }

  const workload = validation.normalized;
  const peakTraffic = calculatePeakTraffic(workload.hourlyTraffic);

  // Common storage and outbound transfer costs added across every hosting option
  const storageCost = workload.storageGB * CONFIG.rates.storagePerGB;
  const transferCost = workload.transferOutGB * CONFIG.rates.transferPerGB;

  // 1. On-Demand IaaS (best VM size for peak load)
  const iaasEvaluation = evaluateOnDemandIaaS(peakTraffic);
  const selectedVM = iaasEvaluation.selected;
  const onDemandComputeCost = selectedVM.monthlyComputeCost;
  const onDemandTotal = onDemandComputeCost + storageCost + transferCost;

  // 2. Reserved IaaS (same VM configuration with reserved discount for full 720 hours)
  const reservedComputeCost =
    onDemandComputeCost * (1 - CONFIG.rates.reservedDiscount);
  const reservedTotal = reservedComputeCost + storageCost + transferCost;

  // 3. PaaS
  const paasInstances = calculateRequiredInstances(
    peakTraffic,
    CONFIG.capacity.paas
  );
  const paasComputeCost =
    paasInstances * CONFIG.rates.paas * CONFIG.hoursPerMonth;
  const paasTotal = paasComputeCost + storageCost + transferCost;

  // 4. SaaS (per-user subscription, unlimited capacity, no VM instances)
  const saasServiceCost = workload.expectedUsers * CONFIG.rates.saasPerUser;
  const saasTotal = saasServiceCost + storageCost + transferCost;

  // 5. On-Premise (Large VM equivalent capacity, 36-month hardware amortisation + monthly upkeep)
  const onPremiseServers = calculateRequiredInstances(
    peakTraffic,
    CONFIG.capacity.largeVM
  );
  const amortisedMonthlyPurchase =
    CONFIG.rates.onPremisePurchase / ON_PREMISE_AMORTISATION_MONTHS;
  const monthlyCostPerServer =
    amortisedMonthlyPurchase + CONFIG.rates.onPremiseMaintenance;
  const onPremiseComputeCost = onPremiseServers * monthlyCostPerServer;
  const onPremiseTotal = onPremiseComputeCost + storageCost + transferCost;

  const options = [
    {
      id: "on-demand-iaas",
      label: "On-Demand IaaS",
      shortLabel: "On-Demand IaaS",
      serviceCostLabel: "VM Compute",
      resourceDetail: `${selectedVM.instances} x ${selectedVM.label}`,
      vmSize: selectedVM.label,
      instanceCount: selectedVM.instances,
      serviceCost: onDemandComputeCost,
      storageCost,
      transferCost,
      totalMonthlyCost: onDemandTotal,
    },
    {
      id: "reserved-iaas",
      label: "Reserved IaaS",
      shortLabel: "Reserved IaaS",
      serviceCostLabel: "Reserved VM Compute",
      resourceDetail: `${selectedVM.instances} x ${selectedVM.label} (40% off)`,
      vmSize: selectedVM.label,
      instanceCount: selectedVM.instances,
      serviceCost: reservedComputeCost,
      storageCost,
      transferCost,
      totalMonthlyCost: reservedTotal,
    },
    {
      id: "paas",
      label: "PaaS",
      shortLabel: "PaaS",
      serviceCostLabel: "PaaS Compute",
      resourceDetail: `${paasInstances} x PaaS Instance`,
      vmSize: "PaaS Instance",
      instanceCount: paasInstances,
      serviceCost: paasComputeCost,
      storageCost,
      transferCost,
      totalMonthlyCost: paasTotal,
    },
    {
      id: "saas",
      label: "SaaS",
      shortLabel: "SaaS",
      serviceCostLabel: "User Subscription",
      resourceDetail: `${workload.expectedUsers.toLocaleString("en-IN")} users (Unlimited)`,
      vmSize: null,
      instanceCount: null,
      serviceCost: saasServiceCost,
      storageCost,
      transferCost,
      totalMonthlyCost: saasTotal,
    },
    {
      id: "on-premise",
      label: "On-Premise",
      shortLabel: "On-Premise",
      serviceCostLabel: "Amortised Hardware & Upkeep",
      resourceDetail: `${onPremiseServers} x Server (36-mo amortised)`,
      vmSize: "On-Premise Server",
      instanceCount: onPremiseServers,
      serviceCost: onPremiseComputeCost,
      storageCost,
      transferCost,
      totalMonthlyCost: onPremiseTotal,
    },
  ];

  const cheapestOption = [...options].sort(
    (a, b) => a.totalMonthlyCost - b.totalMonthlyCost
  )[0];

  return {
    workload: {
      ...workload,
      peakTraffic,
    },
    iaasEvaluation,
    amortisationMonths: ON_PREMISE_AMORTISATION_MONTHS,
    amortisedMonthlyPurchase,
    monthlyCostPerServer,
    storageCost,
    transferCost,
    options,
    cheapestOption,
  };
}
