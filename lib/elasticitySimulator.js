// Elasticity simulation engine for CloudWise (Step 5).
// All system parameters and rate card values are imported from central config.

import { CONFIG } from "./config.js";

export const SIMULATOR_INSTANCE_OPTIONS = [
  {
    id: "smallVM",
    label: "Small VM",
    category: "IaaS",
    capacity: CONFIG.capacity.smallVM,
    hourlyPrice: CONFIG.rates.smallVM,
  },
  {
    id: "mediumVM",
    label: "Medium VM",
    category: "IaaS",
    capacity: CONFIG.capacity.mediumVM,
    hourlyPrice: CONFIG.rates.mediumVM,
  },
  {
    id: "largeVM",
    label: "Large VM",
    category: "IaaS",
    capacity: CONFIG.capacity.largeVM,
    hourlyPrice: CONFIG.rates.largeVM,
  },
  {
    id: "paas",
    label: "PaaS Instance",
    category: "PaaS",
    capacity: CONFIG.capacity.paas,
    hourlyPrice: CONFIG.rates.paas,
  },
];

export function getInstanceConfig(instanceTypeId) {
  return (
    SIMULATOR_INSTANCE_OPTIONS.find((opt) => opt.id === instanceTypeId) || null
  );
}

export function validateHourlyTraffic(hourlyTraffic) {
  if (!Array.isArray(hourlyTraffic) || hourlyTraffic.length !== 24) {
    return {
      valid: false,
      error: "Traffic curve must contain exactly 24 hourly values.",
      values: null,
    };
  }

  const normalized = [];
  for (let hour = 0; hour < 24; hour += 1) {
    const raw = hourlyTraffic[hour];
    if (raw === "" || raw === null || raw === undefined) {
      return {
        valid: false,
        error: `Traffic value at hour ${String(hour).padStart(2, "0")} is missing.`,
        values: null,
      };
    }
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0) {
      return {
        valid: false,
        error: `Traffic value at hour ${String(hour).padStart(2, "0")} must be a non-negative number.`,
        values: null,
      };
    }
    normalized.push(num);
  }

  return {
    valid: true,
    error: null,
    values: normalized,
  };
}

export function calculateRequiredInstancesForHour(
  requestsPerSecond,
  instanceCapacity
) {
  const effectiveCapacity = instanceCapacity * CONFIG.targetUtilisation;
  return Math.max(
    CONFIG.minInstances,
    Math.ceil(requestsPerSecond / effectiveCapacity)
  );
}

export function calculateCostComparison(fixedCost, elasticCost) {
  const moneySaved = fixedCost - elasticCost;
  const savingsPercentage = fixedCost > 0 ? (moneySaved / fixedCost) * 100 : 0;

  return {
    fixedCost,
    elasticCost,
    moneySaved,
    savingsPercentage,
  };
}

export function calculateWastePercentage(activeList, requiredList) {
  let excessSum = 0;
  let activeSum = 0;

  for (let i = 0; i < activeList.length; i += 1) {
    excessSum += Math.max(0, activeList[i] - requiredList[i]);
    activeSum += activeList[i];
  }

  if (activeSum <= 0) {
    return 0;
  }

  return (excessSum / activeSum) * 100;
}

export function runElasticitySimulation(hourlyTraffic, instanceTypeId) {
  const trafficCheck = validateHourlyTraffic(hourlyTraffic);
  if (!trafficCheck.valid) {
    throw new Error(trafficCheck.error);
  }

  const instance = getInstanceConfig(instanceTypeId);
  if (!instance) {
    throw new Error(`Unsupported instance type: ${instanceTypeId}`);
  }

  const traffic = trafficCheck.values;
  const effectiveCapacityPerInstance =
    instance.capacity * CONFIG.targetUtilisation;

  // Step 1: Required instances for every hour (00 to 23)
  const requiredList = traffic.map((rps) =>
    calculateRequiredInstancesForHour(rps, instance.capacity)
  );

  // Step 2: Fixed provisioning holds the maximum required count across all 24 hours
  const fixedInstances = Math.max(...requiredList);

  // Step 3: Elastic provisioning applies the configured scale-up delay (1 hour).
  // At hour 0, active instances = minInstances.
  // For subsequent hours, activeInstances[hour] = requiredInstances[hour - scaleUpDelay].
  const delay = CONFIG.scaleUpDelay;
  const activeElasticList = requiredList.map((_, hour) => {
    if (hour < delay) {
      return CONFIG.minInstances;
    }
    return Math.max(CONFIG.minInstances, requiredList[hour - delay]);
  });

  // Step 4: Build 24 hourly simulation records and detect SLA breaches
  const hourlyResults = [];
  let totalBreachHours = 0;

  for (let hour = 0; hour < 24; hour += 1) {
    const requestsPerSecond = traffic[hour];
    const requiredInstances = requiredList[hour];
    const activeInstances = activeElasticList[hour];
    const availableCapacity = activeInstances * effectiveCapacityPerInstance;
    const fixedAvailableCapacity = fixedInstances * effectiveCapacityPerInstance;
    const isBreach = requestsPerSecond > availableCapacity;

    if (isBreach) {
      totalBreachHours += 1;
    }

    const elasticComputeCost = activeInstances * instance.hourlyPrice;
    const fixedComputeCost = fixedInstances * instance.hourlyPrice;

    hourlyResults.push({
      hour,
      hourLabel: `${String(hour).padStart(2, "0")}:00`,
      requestsPerSecond,
      requiredInstances,
      activeInstances,
      fixedInstances,
      availableCapacity,
      fixedAvailableCapacity,
      isBreach,
      elasticComputeCost,
      fixedComputeCost,
    });
  }

  // Step 5: Compute-only costs (24 hours)
  const fixedCost = fixedInstances * instance.hourlyPrice * 24;
  const elasticCost = hourlyResults.reduce(
    (sum, row) => sum + row.elasticComputeCost,
    0
  );
  const costComparison = calculateCostComparison(fixedCost, elasticCost);

  // Step 6: Over-provisioning waste for both elastic and fixed provisioning
  const elasticWastePercentage = calculateWastePercentage(
    activeElasticList,
    requiredList
  );
  const fixedActiveList = Array(24).fill(fixedInstances);
  const fixedWastePercentage = calculateWastePercentage(
    fixedActiveList,
    requiredList
  );

  return {
    instance,
    targetUtilisation: CONFIG.targetUtilisation,
    minInstances: CONFIG.minInstances,
    scaleUpDelay: CONFIG.scaleUpDelay,
    hoursCount: 24,
    peakTraffic: Math.max(...traffic),
    peakInstancesRequired: fixedInstances,
    fixedInstances,
    totalBreachHours,
    ...costComparison,
    elasticWastePercentage,
    fixedWastePercentage,
    hourlyResults,
  };
}
