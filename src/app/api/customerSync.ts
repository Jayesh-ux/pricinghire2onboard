import API from "./AxiosInstance";

const API_KEY = "my-secret-key-123";
export const PRODUCT_ID = "69b7e431a01880ebe871e5d0"; // ← FIXED: correct HRMS product ID

interface SyncCustomerPayload {
  name: string;
  email: string;
  source: string;
  password: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  message: string;
  customer?: {
    name: string;
    email: string;
    customerId: string;
  };
}

interface ActiveLicenseResponse {
  activeLicense: {
    status: "active" | "inactive" | "expired";
    licenseId?: string;
    expiryDate?: string;
  } | null;
}

export const syncCustomer = async (data: SyncCustomerPayload) => {
  try {
    const res = await API.post("/api/external/customer-sync", data, {
      headers: { "x-api-key": API_KEY },
    });
    return res.data;
  } catch (error: any) {
    console.error("syncCustomer error:", error);
    throw error;
  }
};

export const checkCustomerExists = async (email: string): Promise<boolean> => {
  try {
    const res = await API.post(
      "/api/external/customer-exists",
      { email },
      { headers: { "x-api-key": API_KEY } }
    );
    return res.data.exists;
  } catch (error: any) {
    console.error("checkCustomerExists error:", error);
    return false;
  }
};

export const loginCustomer = async (data: LoginPayload): Promise<LoginResponse> => {
  try {
    const res = await API.post("/api/external/customer-login", data, {
      headers: { "x-api-key": API_KEY },
    });
    return res.data;
  } catch (error: any) {
    console.error("loginCustomer error:", error);
    if (error.response?.status === 401) {
      throw new Error("Invalid email or password");
    }
    throw error;
  }
};

// ── Check if a customer has an active license for HRMS ──
export const getActiveLicense = async (email: string): Promise<boolean> => {
  try {
    const res = await API.get(
      `/api/external/actve-license/${email}?productId=${PRODUCT_ID}`,
      { headers: { "x-api-key": API_KEY } }
    );
    const data: ActiveLicenseResponse = res.data;
    return data.activeLicense?.status === "active";
  } catch (error: any) {
    console.error("getActiveLicense error:", error);
    return false;
  }
};

// ── Sync hashed password back to LMS after signup/password change ──
export const syncPasswordToLMS = async (email: string, password: string): Promise<void> => {
  try {
    await API.post(
      "/api/external/customer-password-sync",
      { email, password },
      { headers: { "x-api-key": API_KEY } }
    );
  } catch (error: any) {
    // Non-fatal — log but don't block the user
    console.error("syncPasswordToLMS error:", error);
  }
};