import React, { useState } from "react";
import { FeatherLock, FeatherZap } from "../components/icons";
import { Link, useNavigate } from "../router/Router";
import { useStore } from "../state/StoreContext";

export function LoginPage() {
  const navigate = useNavigate();
  const { signInDemo } = useStore();
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inferredName = email.split("@")[0] || "Luxtronics Member";
    signInDemo(inferredName, email);
    navigate("/account");
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-12">
      <div className="rounded-3xl border border-neutral-border bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <FeatherZap className="h-5 w-5" />
          </span>
          <h1 className="font-['Bricolage_Grotesque'] text-[24px] font-[800]">
            Sign in to Luxtronics
          </h1>
        </div>
        <p className="mt-2 text-body text-subtext-color">
          Frontend session preview. Backend JWT/OAuth authentication will
          connect here later.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-caption-bold">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-neutral-900 py-3 text-body-bold text-white hover:bg-brand-600"
          >
            <FeatherLock className="h-4 w-4" />
            Sign In
          </button>
        </form>

        <p className="mt-5 text-center text-body text-subtext-color">
          New to Luxtronics?{" "}
          <Link
            to="/register"
            className="font-semibold text-brand-600 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { signInDemo } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signInDemo(name, email);
    navigate("/account");
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-12">
      <div className="rounded-3xl border border-neutral-border bg-white p-8 shadow-sm">
        <h1 className="font-['Bricolage_Grotesque'] text-[24px] font-[800]">
          Create Luxtronics Account
        </h1>
        <p className="mt-2 text-body text-subtext-color">
          Save wishlists, manage delivery pincodes, and track order previews.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-caption-bold">Full name</label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className="w-full rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-caption-bold">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-neutral-border px-4 py-2.5 text-body focus:border-brand-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-neutral-900 py-3 text-body-bold text-white hover:bg-brand-600"
          >
            Create Account
          </button>
        </form>

        <p className="mt-5 text-center text-body text-subtext-color">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-600 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

