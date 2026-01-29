import { Link } from "react-router-dom";
import { isAuthed } from "../auth";
import { useAuthRedirect } from "../hooks/useAuthRedirect";
import { useLoginForm } from "../hooks/useLoginForm";

export default function Login() {
  useAuthRedirect(isAuthed, "/rooms");
  const {
    username,
    setUsername,
    password,
    setPassword,
    loading,
    error,
    onSubmit,
  } = useLoginForm();

  return (
    <div className="auth-container">
      <h2>Login</h2>

      <form className="auth-form" onSubmit={onSubmit}>
        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} />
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
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
      <div className="err-msg">
        {error && <div className="form-error">{error}</div>}
        <p className="subtle">
        <Link to="/register">Create account</Link>
      </p>
      </div>
      
      <div>
        <p>Mock User:</p>
        <p>1. Username: joe & Password: 1234 (LEAD)</p>
        <p>2. Username: art & Password: 1234 (CO_LEAD)</p>
        <p>3. Username: toy & Password: 1234 (VIEW)</p>
      </div>
    </div>
  );
}
