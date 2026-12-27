import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../lib/axios";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    try {
      await api.post("/auth/login", { email, password });
      toast.success("Logged in successfully");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-950 px-4 py-10 text-stone-100">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-6 rounded-2xl border border-stone-800/90 bg-stone-900/95 p-7 shadow-[0_20px_60px_rgba(0,0,0,0.65)] ring-1 ring-amber-500/10 sm:p-9"
      >
        <header className="space-y-2 border-b border-stone-800/80 pb-5">
          <p className="inline-block rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
            StudyHub
          </p>
          <h1 className="pt-1 text-2xl font-bold tracking-tight text-stone-50">
            Welcome back
          </h1>
          <p className="text-sm text-stone-400">
            Sign in to track tasks, notes, and streaks.
          </p>
        </header>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-stone-300"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-stone-800 bg-stone-950/90 px-4 py-2.5 text-sm text-stone-100 placeholder:text-stone-500 transition duration-200 hover:border-stone-700 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-stone-300"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-stone-800 bg-stone-950/90 px-4 py-2.5 text-sm text-stone-100 placeholder:text-stone-500 transition duration-200 hover:border-stone-700 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-stone-950 shadow-lg shadow-amber-500/15 transition duration-200 hover:bg-amber-400 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-stone-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Signing in..." : "Login"}
        </button>

        <p className="text-center text-sm text-stone-400">
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            className="font-semibold text-amber-400 transition hover:text-amber-300 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </form>
    </main>
  );
}