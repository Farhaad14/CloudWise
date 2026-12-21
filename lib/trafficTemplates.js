// Illustrative 24-hour traffic templates (requests per second from hour 00 to 23).

export const TRAFFIC_TEMPLATES = {
  "college-erp": {
    id: "college-erp",
    label: "College ERP",
    description:
      "Academic workload with daytime peaks during lectures, attendance and administrative hours.",
    hourlyRequests: [
      2, 2, 1, 1, 2, 4, 10, 25,
      65, 110, 120, 105, 95, 70, 90, 95,
      80, 55, 35, 22, 15, 10, 6, 3,
    ],
  },
  "food-delivery": {
    id: "food-delivery",
    label: "Food Delivery",
    description:
      "Consumer ordering workload with sharp peaks around lunch and dinner hours.",
    hourlyRequests: [
      18, 10, 5, 3, 2, 3, 8, 22,
      45, 55, 48, 85, 150, 165, 110, 55,
      50, 65, 120, 185, 210, 175, 105, 45,
    ],
  },
};

export const TRAFFIC_PATTERN_OPTIONS = [
  { id: "college-erp", label: "College ERP" },
  { id: "food-delivery", label: "Food Delivery" },
  { id: "custom", label: "Custom Traffic" },
];

export function getTemplateTraffic(patternId) {
  const template = TRAFFIC_TEMPLATES[patternId];
  if (!template) {
    return Array(24).fill("");
  }
  return [...template.hourlyRequests];
}
