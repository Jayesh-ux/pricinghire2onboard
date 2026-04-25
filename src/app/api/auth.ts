import axios from "axios";
import API from "./AxiosInstance";
import { syncCustomer } from "./customerSync";

// HRMS API instance - separate from LMS
// Use local backend for development, production backend for deployment
const HRMS_BASE_URL = window.location.hostname === "localhost" 
  ? "http://localhost:8000" 
  : "https://hrms-backend-1.onrender.com"; // Update this to your production backend URL

const HRMS_API = axios.create({
  baseURL: HRMS_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// Get logged-in user details
export const fetchUser = async () => {
  const token = localStorage.getItem("token");

  const res = await HRMS_API.get(`/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  return res.data;
};

// Login user - uses HRMS backend
export const loginUser = async (email: string, password: string) => {
  console.log("🔐 Login hitting:", HRMS_API.defaults.baseURL);
  
  const res = await HRMS_API.post(`/api/auth/login`, {
    email,
    password
  });

  // Store token and user data
  if (res.data.access_token) {
    localStorage.setItem("token", res.data.access_token);
    localStorage.setItem("userData", JSON.stringify(res.data.user));
  }

  return res.data;
};

// Register user - uses LMS customer-sync endpoint
export const registerUser = async (name: string, email: string, password: string, orgName?: string) => {
  const res = await syncCustomer({
    name,
    email,
    password,
    source: "HRMS"
  });

  // Store token if returned
  if (res.data?.token) {
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("userData", JSON.stringify(res.data.user));
  }

  return res.data;
};

// Logout user
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("userData");
  window.location.href = "/login";
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const token = localStorage.getItem("token");
  return !!token;
};

// Get user from localStorage (no API call)
export const getStoredUser = () => {
  const userDataStr = localStorage.getItem("user");
  if (!userDataStr) return null;
  
  try {
    return JSON.parse(userDataStr);
  } catch (error) {
    console.error("Failed to parse user data:", error);
    return null;
  }
};