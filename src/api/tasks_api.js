import { client } from "./client";

export async function getTasks(roomId) {
  const res = await client.get(`/rooms/${roomId}/tasks`);
  return res.data;
}

export async function createTask(roomId, taskName) {
  const res = await client.post(`/rooms/${roomId}/tasks`, { taskName });
  return res.data;
}

export async function updateTaskStatus(roomId, taskId, status) {
  const res = await client.put(`/rooms/${roomId}/tasks/${taskId}`, { status });
  return res.data;
}

export async function deleteTaskById(roomId, taskId) {
  const res = await client.delete(`/rooms/${roomId}/tasks/${taskId}`);
  return res.data;
}
