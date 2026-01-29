import { useRoomsPage } from "../hooks/useRoomsPage";

export default function Rooms() {
  const {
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
  } = useRoomsPage();

  return (
    <div className="page">
      <div className="topbar">
        <h2>Rooms</h2>
        <div className="user">
          <p>
            User: <span className="user-name">
              {user?.username || user?.name}
            </span>
          </p>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="input-row">
        <input
          placeholder="Create new project"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
        />
        <button className="primary" onClick={createRoom}>Create</button>
      </div>
      {error && <div className="form-error">{error}</div>}

      {loadError && <div className="alert">{loadError}</div>}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : (
        <div className="room-list">
          {rooms.map((r) => (
            <div
              key={r.roomId}
              className="room-card"
              onClick={() => goRoom(r)
              }
            >
              <div>{r.roomName}</div>
              <div className="subtle">My Access: {r.myAccess}</div>
            </div>
          ))}
          {rooms.length === 0 && <p className="subtle">No rooms yet. Create one above.</p>}
        </div>
      )}
    </div>
  );
}
