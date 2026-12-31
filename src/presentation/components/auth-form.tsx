"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

interface AuthFormProps {
  mode: "login" | "signup";
}

interface FormState {
  name: string;
  email: string;
  password: string;
}

export function AuthForm({ mode }: AuthFormProps) {
  const [values, setValues] = useState<FormState>({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const isSignup = mode === "signup";

  function update(field: keyof FormState, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate(): boolean {
    const nextErrors: Partial<FormState> = {};
    if (isSignup && values.name.trim().length < 2) {
      nextErrors.name = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (values.password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess(null);
    if (!validate() || submitting) return;

    setSubmitting(true);
    // Mock auth only: no Supabase Auth call yet.
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSubmitting(false);
    setSuccess(
      isSignup
        ? `Welcome aboard, ${values.name.trim()}! (Mock signup — real auth wiring comes later.)`
        : `Signed in as ${values.email.trim()}. (Mock login — real auth wiring comes later.)`,
    );
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          {isSignup ? "Create your RentFlow account" : "Welcome back"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isSignup
            ? "Rent out your gear and book what you need."
            : "Log in to manage your bookings and listings."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {isSignup && (
            <div>
              <label htmlFor="auth-name" className="text-sm font-medium text-slate-700">
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                value={values.name}
                onChange={(e) => update("name", e.target.value)}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                  errors.name
                    ? "border-red-400 focus:ring-red-500/20"
                    : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20"
                }`}
                placeholder="Alex Rivera"
              />
              {errors.name && <p className="mt-1 text-xs font-medium text-red-600">{errors.name}</p>}
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                errors.email
                  ? "border-red-400 focus:ring-red-500/20"
                  : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20"
              }`}
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="auth-password" className="text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={values.password}
              onChange={(e) => update("password", e.target.value)}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                errors.password
                  ? "border-red-400 focus:ring-red-500/20"
                  : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20"
              }`}
              placeholder="At least 8 characters"
            />
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting
              ? isSignup
                ? "Creating account..."
                : "Logging in..."
              : isSignup
                ? "Create account"
                : "Log in"}
          </button>

          {success && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 ring-1 ring-emerald-600/20">
              {success}
            </p>
          )}
        </form>
      </div>

      <p className="mt-4 text-center text-sm text-slate-500">
        {isSignup ? "Already have an account? " : "New to RentFlow? "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="font-semibold text-indigo-600 hover:text-indigo-700"
        >
          {isSignup ? "Log in" : "Sign up"}
        </Link>
      </p>
    </div>
  );
}
