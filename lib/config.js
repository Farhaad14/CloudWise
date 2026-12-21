// Central configuration for CloudWise (ABES Cloud Hackathon 2026 - Problem 2).
// All monetary values are in INR (Indian Rupees).

export const CONFIG = {
  targetUtilisation: 0.70, // Target CPU/load utilisation ratio (70%) before scaling out
  minInstances: 1,         // Minimum number of running compute instances
  scaleUpDelay: 1,         // Delay in hours before a newly scaled-up instance handles traffic
  hoursPerMonth: 720,      // Total billing hours in a standard month (30 days * 24 hours)
  daysPerMonth: 30,        // Standard number of days per month

  rates: {
    smallVM: 4,                 // INR per instance-hour
    mediumVM: 8,                // INR per instance-hour
    largeVM: 16,                // INR per instance-hour
    paas: 6,                    // INR per instance-hour
    saasPerUser: 150,           // INR per user per month
    storagePerGB: 2,            // INR per GB per month
    transferPerGB: 5,           // INR per GB transferred per month
    reservedDiscount: 0.40,     // 40% discount fraction for reserved instances
    onPremisePurchase: 240000,  // One-time hardware purchase cost in INR
    onPremiseMaintenance: 3000  // Monthly maintenance cost in INR
  },

  // Maximum request/user load capacity handled per single instance (unit: concurrent load units)
  capacity: {
    smallVM: 100,
    mediumVM: 200,
    largeVM: 400,
    paas: 150
  }
};
