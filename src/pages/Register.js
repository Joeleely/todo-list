import { Link } from "react-router-dom";
import { useRegisterForm } from "../hooks/useRegisterForm";

export default function Register() {
    const {
        username,
        setUsername,
        name,
        setName,
        password,
        setPassword,
        loading,
        error,
        onSubmit,
    } = useRegisterForm();

    return (
        <div className="auth-container">
            <h2>Register</h2>

            <form className="auth-form" onSubmit={onSubmit}>
                <label>
                    Username
                    <input value={username} onChange={(e) => setUsername(e.target.value)} />
                </label>

                <label>
                    Name
                    <input value={name} onChange={(e) => setName(e.target.value)} />
                </label>

                <label>
                    Password
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </label>

                <button className="primary" type="submit" disabled={loading}>
                    {loading ? "Creating..." : "Create account"}
                </button>
            </form>
            {error && <div className="form-error">{error}</div>}
            <p className="subtle" style={{ textAlign: "start", marginTop: 12 }}>
                Already have an account? <Link to="/login">Log in</Link>
            </p>
        </div>
    );
}
