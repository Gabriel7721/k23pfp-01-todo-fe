import * as SecureStorage from "expo-secure-store";
import { Platform } from "react-native";

export const storage = {
  async getItem(key: string) {
    try {
      if (Platform.OS === "web") {
        return Promise.resolve(
          typeof localStorage !== "undefined" ? localStorage.getItem(key) : null
        );
      }
      return await SecureStorage.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async setItem(key: string, value: string) {
    try {
      if (Platform.OS === "web") {
        typeof localStorage !== "undefined"
          ? localStorage.setItem(key, value)
          : null;
        return;
      }
      await SecureStorage.setItemAsync(key, value);
    } catch {}
  },

  async deleteItem(key: string) {
    try {
      if (Platform.OS === "web") {
        typeof localStorage !== "undefined"
          ? localStorage.removeItem(key)
          : null;
        return;
      }
      await SecureStorage.deleteItemAsync(key);
    } catch {}
  },
};
