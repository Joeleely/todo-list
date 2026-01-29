import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUser, clearToken } from "../auth";
import { getRooms, createRoom as createRoomApi } from "../api/rooms_api";

export function useRoomsPage() {
  const navigate = useNavigate();
  const user = getUser();

  const [rooms, setRooms] = useState([]);
  const [roomName, setRoomName] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");

  async function loadRooms() {
    try {
      setLoading(true);
      const data = await getRooms();
      setRooms(data.rooms || []);
      setLoadError("");
    } catch (err) {
      const msg = err?.response?.data?.error || "Could not load rooms";
      setLoadError(msg);

      if (err?.response?.status === 401) {
        clearToken();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }

  async function createRoom() {
    if (!roomName.trim()) return;

    try {
      await createRoomApi(roomName);
      setRoomName("");
      await loadRooms();
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to create room");
    }
  }

  function logout() {
    clearToken();
    navigate("/login");
  }

  function goRoom(r) {
    navigate(`/rooms/${r.roomId}`, {
      state: { roomName: r.roomName, myAccess: r.myAccess },
    });
  }

  useEffect(() => {
    loadRooms();
  }, []);

  return {
    user,
    rooms,
    roomName,
    setRoomName,
    loading,
    loadError,
    error,
    createRoom,
    logout,
    goRoom,
  };
}
