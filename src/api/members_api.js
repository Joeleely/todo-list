import { client } from "./client";

export async function getMembers(roomId) {
  const res = await client.get(`/rooms/${roomId}/members`);
  return res.data;
}

export async function addMember(roomId, username, access) {
  const res = await client.post(`/rooms/${roomId}/members`, { username, access });
  return res.data;
}

export async function changeMemberRole(roomId, userId, access) {
  const res = await client.patch(`/rooms/${roomId}/members/${userId}`, { access });
  return res.data;
}

export async function removeMember(roomId, userId) {
  const res = await client.delete(`/rooms/${roomId}/members/${userId}`);
  return res.data;
}
