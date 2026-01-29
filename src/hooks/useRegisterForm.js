import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../api/auth_api";

export function useRegisterForm() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function onSubmit(e) {
        e.preventDefault();

        if (!username || !name || !password) {
            setError("Please fill all fields");
            return;
        }


        try {
            setError("");
            setLoading(true);
            await register(username, name, password);
            //alert("Registered. Please login.");
            navigate("/login");
        } catch (err) {
            setError(err?.response?.data?.error || "Register failed");
        } finally {
            setLoading(false);
        }
    }

    return {
        username,
        setUsername,
        name,
        setName,
        password,
        setPassword,
        loading,
        error,
        onSubmit,
    };
}
