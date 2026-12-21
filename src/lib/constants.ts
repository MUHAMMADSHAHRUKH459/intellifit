// Defaults used when a new gym is created. Each gym stores its own values in the database.
export const DEFAULT_TIMEZONE = "Asia/Karachi";
export const DEFAULT_COUNTRY_CODE = "92"; // used to turn 03xx numbers into WhatsApp links
export const DEFAULT_CURRENCY = "PKR";
export const DEFAULT_MONTHLY_FEE = 1500;
export const DEFAULT_PT_FEE = 2000;
export const DEFAULT_GRACE_DAYS = 7; // must match receive_fee() in the database

// Country presets used at signup. The owner can change each value later in Settings.
export const COUNTRIES = [
  { name: "Pakistan", code: "92", currency: "PKR", timezone: "Asia/Karachi" },
  { name: "India", code: "91", currency: "INR", timezone: "Asia/Kolkata" },
  { name: "Bangladesh", code: "880", currency: "BDT", timezone: "Asia/Dhaka" },
  { name: "United Arab Emirates", code: "971", currency: "AED", timezone: "Asia/Dubai" },
  { name: "Saudi Arabia", code: "966", currency: "SAR", timezone: "Asia/Riyadh" },
  { name: "United Kingdom", code: "44", currency: "GBP", timezone: "Europe/London" },
  { name: "United States", code: "1", currency: "USD", timezone: "America/New_York" },
] as const;

export const CURRENCIES = ["PKR", "INR", "BDT", "AED", "SAR", "GBP", "USD", "EUR", "CAD", "AUD"] as const;
