import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const navigate = useNavigate();
  const { login, register, isAuthenticated } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [form, setForm] = useState({ username: "", password: "", fullName: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegisterMode) {
        await register(form.username.trim(), form.password, form.fullName.trim());
        setIsRegisterMode(false);
        setError("Registration successful. Please log in.");
      } else {
        await login(form.username.trim(), form.password);
        navigate("/dashboard", { replace: true });
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow">
        <h1 className="mb-2 text-2xl font-bold text-slate-800">CWSMS</h1>
        <p className="mb-6 text-sm text-slate-600">{isRegisterMode ? "Create a new account" : "Sign in to continue"}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegisterMode ? (
            <div>
              <label className="mb-1 block text-sm text-slate-700">Full Name</label>
              <input
                name="fullName"
                required
                value={form.fullName}
                onChange={handleChange}
                className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>
          ) : null}
          <div>
            <label className="mb-1 block text-sm text-slate-700">Username</label>
            <input
              name="username"
              required
              value={form.username}
              onChange={handleChange}
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-700">Password</label>
            <input
              type="password"
              name="password"
              required
              value={form.password}
              onChange={handleChange}
              className="w-full rounded border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-blue-700 px-4 py-2 text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Please wait..." : isRegisterMode ? "Register" : "Login"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setError("");
            setIsRegisterMode((prev) => !prev);
          }}
          className="mt-4 text-sm text-blue-700 hover:underline"
        >
          {isRegisterMode ? "Already have an account? Login" : "No account? Register"}
        </button>
      </div>
    </div>
  );
}

export default LoginPage;
