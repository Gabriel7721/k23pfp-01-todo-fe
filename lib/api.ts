import axios from "axios";
import { Platform } from "react-native";
import { storage } from "./storage";

const LAN = "192.168.160.126";
const NEXT_PORT = 3000;

export const API_BASE =
  Platform.OS === "web"
    ? `http://localhost:${NEXT_PORT}`
    : `http://${LAN}:${NEXT_PORT}`;
const TOKEN_KEY = "token";

export async function setToken(token: string) {
  await storage.setItem(TOKEN_KEY, token);
}
export async function getToken() {
  return storage.getItem(TOKEN_KEY);
}
export async function clearToken() {
  await storage.deleteItem(TOKEN_KEY);
}

export const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(async (config) => {
  try {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {}
  return config;
});
