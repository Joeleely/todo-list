import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Rooms from "./pages/Rooms";
import Tasks from "./pages/Tasks";
import ProtectRoute from "./ProtectRoute";
import "./App.css";
import "./styles/auth.css";
import "./styles/task.css";
import "./styles/room.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/rooms" element={<ProtectRoute><Rooms /></ProtectRoute> } />
        <Route path="/rooms/:roomId" element={<ProtectRoute><Tasks /></ProtectRoute>} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
