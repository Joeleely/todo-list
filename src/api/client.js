import axios from "axios";
import { getToken } from "../auth";

export const client = axios.create({
  baseURL: "http://localhost:4000",
});

client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
