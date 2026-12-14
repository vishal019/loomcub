export interface ServiceabilityResult {
  serviceable: boolean;
  pincode: string;
  city: string;
  state: string;
  estimatedDays: string;
  codAvailable: boolean;
  courierPartner: string;
}

const PIN_PREFIX_MAP: Record<string, { city: string; state: string; days: string }> = {
  "11": { city: "New Delhi", state: "Delhi", days: "2–3 business days" },
  "12": { city: "Gurugram", state: "Haryana", days: "2–4 business days" },
  "20": { city: "Noida", state: "Uttar Pradesh", days: "2–4 business days" },
  "30": { city: "Jaipur", state: "Rajasthan", days: "3–4 business days" },
  "38": { city: "Ahmedabad", state: "Gujarat", days: "3–4 business days" },
  "40": { city: "Mumbai", state: "Maharashtra", days: "2–3 business days" },
  "41": { city: "Pune", state: "Maharashtra", days: "2–3 business days" },
  "50": { city: "Hyderabad", state: "Telangana", days: "2–4 business days" },
  "56": { city: "Bengaluru", state: "Karnataka", days: "2–3 business days" },
  "60": { city: "Chennai", state: "Tamil Nadu", days: "3–4 business days" },
  "68": { city: "Kochi", state: "Kerala", days: "3–5 business days" },
  "70": { city: "Kolkata", state: "West Bengal", days: "3–4 business days" },
  "80": { city: "Patna", state: "Bihar", days: "4–6 business days" },
};

export async function checkPincodeServiceability(pincode: string): Promise<ServiceabilityResult> {
  const clean = pincode.trim();
  if (!/^[1-9][0-9]{5}$/.test(clean)) {
    return {
      serviceable: false,
      pincode: clean,
      city: "",
      state: "",
      estimatedDays: "",
      codAvailable: false,
      courierPartner: "",
    };
  }

  const prefix2 = clean.slice(0, 2);
  const region = PIN_PREFIX_MAP[prefix2] ?? {
    city: "Metro / Tier-2 Hub",
    state: "India",
    days: "4–6 business days",
  };

  return {
    serviceable: true,
    pincode: clean,
    city: region.city,
    state: region.state,
    estimatedDays: region.days,
    codAvailable: true,
    courierPartner: "BlueDart / Delhivery via Shiprocket",
  };
}

export interface ShiprocketManifestPayload {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingLine1: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  totalAmount: number;
  paymentMethod: string;
  items: { name: string; sku: string; units: number; sellingPrice: number }[];
}

export async function createShiprocketShipmentStub(payload: ShiprocketManifestPayload) {
  // Architecture ready for Shiprocket v2 REST integration using SHIPROCKET_EMAIL / SHIPROCKET_PASSWORD
  const trackingNumber = `SR-${payload.orderNumber.replace(/[^A-Z0-9]/g, "")}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;
  return {
    shiprocketOrderId: `SHP-${Date.now().toString().slice(-6)}`,
    trackingNumber,
    courierName: "Delhivery Express",
  };
}
