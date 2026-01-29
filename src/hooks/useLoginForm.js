import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setUser, setToken } from "../auth";
import { login } from "../api/auth_api";

export function useLoginForm() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    if (!username || !password) {
      setError("Please enter username and password");
      return;
    }

    try {
      setLoading(true);
      const data = await login(username, password);
      setToken(data.token);
      setUser(data.user);
      navigate("/rooms");
    } catch (err) {
      setError(err?.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return {
    username,
    setUsername,
    password,
    setPassword,
    loading,
    error,
    onSubmit,
  };
}
