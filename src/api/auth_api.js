import { client } from "./client";

export async function login(username, password) {
  const res = await client.post("/auth/login", { username, password });
  return res.data;
}

export async function register(username, name, password) {
  const res = await client.post("/auth/register", { username, name, password });
  return res.data;
}