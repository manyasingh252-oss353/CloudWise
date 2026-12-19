// Fictional ABES Cloud rate card (educational only). Change prices ONLY here.
export const RATE_CARD = {
  vm: { small: 2, medium: 5, large: 10 },          // Rs per hour
  storagePerGB: 0.5,                               // Rs per GB per month
  database: { none: 0, basic: 300, standard: 700, advanced: 1500 }, // Rs per month
  bandwidthPerGB: 1,                               // Rs per GB
  support: { basic: 0, standard: 200 },            // Rs per month
};
export const DISCLAIMER = 'These are fictional ABES Cloud educational rates, not actual commercial cloud prices.';
