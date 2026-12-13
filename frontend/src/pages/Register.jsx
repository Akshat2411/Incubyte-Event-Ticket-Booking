
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Ticket, User, Mail, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();


  async function handleSubmit(e) {

    e.preventDefault();
    setError("");

    if (password.length < 8) {

      setError("Password must contain at least 8 characters.");
      return;

    }

    if (password !== confirmPassword) {

      setError("Passwords do not match.");
      return;

    }

    setBusy(true);

    try {

      await register(name, email, password);

      navigate("/login", { replace: true });

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Registration failed. Please check your details."
      );

    } finally {

      setBusy(false);

    }

  }


  const inputClass =
    "w-full bg-[#0b1020] border border-slate-700 rounded-lg py-3 pl-11 pr-4 outline-none focus:border-violet-500";


  return (

    <div className="min-h-screen bg-[#0b1020] flex items-center justify-center p-6 text-white">

      <div className="w-full max-w-md">

        <div className="text-center mb-8">

          <div className="bg-violet-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">

            <Ticket size={32} />

          </div>

          <h1 className="text-3xl font-bold">
            Create your account
          </h1>

          <p className="text-slate-400 mt-2">
            Discover experiences worth remembering
          </p>

        </div>


        <form
          onSubmit={handleSubmit}
          className="bg-[#171d30] border border-slate-800 rounded-2xl p-8 space-y-5"
        >

          {error && (

            <div
              role="alert"
              className="bg-red-500/10 text-red-400 p-3 rounded-lg text-sm"
            >
              {error}
            </div>

          )}


          <div>

            <label htmlFor="name" className="block text-sm mb-2">
              Full name
            </label>

            <div className="relative">

              <User
                className="absolute left-3 top-3 text-slate-400"
                size={20}
              />

              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                maxLength={100}
                required
                className={inputClass}
              />

            </div>

          </div>


          <div>

            <label htmlFor="email" className="block text-sm mb-2">
              Email address
            </label>

            <div className="relative">

              <Mail
                className="absolute left-3 top-3 text-slate-400"
                size={20}
              />

              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className={inputClass}
              />

            </div>

          </div>


          <div>

            <label htmlFor="password" className="block text-sm mb-2">
              Password
            </label>

            <div className="relative">

              <Lock
                className="absolute left-3 top-3 text-slate-400"
                size={20}
              />

              <input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                minLength={8}
                maxLength={128}
                required
                className={inputClass}
              />

            </div>

          </div>


          <div>

            <label
              htmlFor="confirmPassword"
              className="block text-sm mb-2"
            >
              Confirm password
            </label>

            <div className="relative">

              <Lock
                className="absolute left-3 top-3 text-slate-400"
                size={20}
              />

              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                required
                className={inputClass}
              />

            </div>

          </div>


          <button
            type="submit"
            disabled={busy}
            className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 rounded-lg py-3 font-semibold"
          >

            {busy ? "Creating account..." : "Create Account"}

          </button>


          <p className="text-center text-sm text-slate-400">

            Already have an account?{" "}

            <Link
              to="/login"
              className="text-violet-400 hover:underline"
            >
              Sign In
            </Link>

          </p>

        </form>

      </div>

    </div>

  );

}
