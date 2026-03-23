import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../utils/session";

export default function PortalPage() {
  const { isAuthenticated, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <div className="p-8 text-sm text-slate-500">Loading session...</div>;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Petty Cash Management System
            </h1>
            <p className="text-sm text-slate-500">
              Advance allocation, expense control, and bill verification
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      <main className="flex min-h-[calc(100vh-73px)] items-center justify-center px-4">
        <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
          <div className="text-center">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-500">
              Accounts Portal
            </p>
            <h2 className="mt-4 text-4xl font-semibold text-slate-900">
              Petty Cash Management System
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-slate-500">
              Manage advances, submit expenses, track balances, and complete bill
              verification in one clean workflow for makers and checkers.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <Link
              to="/login"
              className="rounded-xl border border-blue-200 bg-blue-50 px-6 py-5 text-left transition hover:bg-blue-100"
            >
              <p className="text-lg font-semibold text-slate-800">Login</p>
              <p className="mt-2 text-sm text-slate-500">
                Access your maker or checker dashboard using your existing account.
              </p>
            </Link>

            <Link
              to="/register"
              className="rounded-xl border border-blue-200 bg-blue-50 px-6 py-5 text-left transition hover:bg-blue-100"
            >
              <p className="text-lg font-semibold text-slate-800">Register</p>
              <p className="mt-2 text-sm text-slate-500">
                Create a new maker or checker account and start using the system.
              </p>
            </Link>
          </div>

          {/* <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/login"
              className="rounded-lg bg-blue-500 px-5 py-3 text-sm font-medium text-white hover:bg-blue-600"
            >
              Go to Login
            </Link>
            <Link
              to="/register"
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Create Account
            </Link>
          </div> */}
        </div>
      </main>
    </div>
  );
}
