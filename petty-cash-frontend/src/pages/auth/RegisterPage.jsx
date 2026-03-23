import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { registerApi } from "../../api/authApi";
import { ROLES } from "../../utils/constants";
import { useAuth } from "../../utils/session";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { isAuthenticated, extractErrorMessage } = useAuth();
  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
    confirm_password: "",
    role: ROLES.MAKER,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (field) => (event) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.password !== formData.confirm_password) {
      setError("Password confirmation does not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");
      const response = await registerApi(formData);
      setSuccess(
        response.message || "Account created successfully, please login."
      );
      window.setTimeout(() => {
        navigate("/login", {
          replace: true,
          state: { successMessage: "Account created successfully, please login." },
        });
      }, 1200);
    } catch (apiError) {
      setError(extractErrorMessage(apiError, "Unable to create account."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8"
      >
        <h1 className="text-3xl font-semibold text-slate-900">Register</h1>
        <p className="mt-2 text-sm text-slate-500">
          Create a new petty cash portal account
        </p>

        {error ? (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        ) : null}

        <div className="mt-6 space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={formData.full_name}
            onChange={handleChange("full_name")}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />
          <input
            type="text"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange("username")}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange("email")}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />
          <select
            value={formData.role}
            onChange={handleChange("role")}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value={ROLES.MAKER}>MAKER</option>
            <option value={ROLES.CHECKER}>CHECKER</option>
          </select>
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange("password")}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={formData.confirm_password}
            onChange={handleChange("confirm_password")}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="block w-full rounded-lg bg-blue-500 px-4 py-3 text-center font-medium text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Register"}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-blue-600 hover:text-blue-700">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
