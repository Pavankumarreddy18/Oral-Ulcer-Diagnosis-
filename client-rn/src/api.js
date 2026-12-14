import { NativeModules } from "react-native";

const getDefaultApiBase = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  try {
    const scriptURL = NativeModules?.SourceCode?.scriptURL || "";
    const match = scriptURL.match(/^https?:\/\/([^/:]+)(?::\d+)?/);
    if (match && match[1] && !match[1].includes("exp.direct") && !match[1].includes("ngrok")) {
      return `http://${match[1]}:5000`;
    }
  } catch (_) {}
  return "http://10.54.51.193:5000";
};

const API_BASE = getDefaultApiBase();

export const api = async (url, method = "GET", body = null, token = null) => {
  const headers = { 
    "Content-Type": "application/json",
    "Bypass-Tunnel-Reminder": "true"
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  
  const finalUrl = url.startsWith("http") ? url : `${API_BASE}${url}`;
  
  try {
    const res = await fetch(finalUrl, { method, headers, body: body ? JSON.stringify(body) : null });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.msg || data.error || "Request failed");
    return data;
  } catch (err) {
    if (err.message === "Network request failed") {
      throw new Error(`Cannot reach server at ${API_BASE}. Make sure backend is running and reachable from your phone.`);
    }
    throw err;
  }
};
