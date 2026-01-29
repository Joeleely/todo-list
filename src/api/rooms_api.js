import { client } from "./client";

export async function getRooms() {
  const res = await client.get("/rooms");
  return res.data;
}

export async function createRoom(roomName) {
  const res = await client.post("/rooms", { roomName });
  return res.data;
}
