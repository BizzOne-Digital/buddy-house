"use client";

import { useState } from "react";

const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-base text-zinc-900 shadow-sm outline-none placeholder:text-zinc-400 focus:border-[#e10600] focus:ring-2 focus:ring-[#e10600]/20";

export function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        setError("Invalid email or password");
        return;
      }
      window.location.href = "/admin";
    } catch {
      setError("Could not sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="w-full max-w-sm space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-lg sm:p-8"
    >
      <div>
        <h1 className="text-xl font-bold text-zinc-900">Admin</h1>
        <p className="text-sm text-zinc-500">Orders dashboard only</p>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="admin-email" className="text-sm font-medium text-zinc-700">
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          placeholder="admin@buddyhouse.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="admin-password" className="text-sm font-medium text-zinc-700">
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          placeholder="Your password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </div>

      {error && <p className="text-sm font-medium text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#e10600] py-2.5 font-semibold text-white disabled:opacity-50"
      >
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
