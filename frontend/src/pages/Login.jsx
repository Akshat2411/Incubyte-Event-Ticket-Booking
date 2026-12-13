
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Ticket, Mail, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();


  async function handleSubmit(e) {

    e.preventDefault();

    setError("");
    setBusy(true);

    try {

      await login(email, password);

      navigate("/", { replace: true });

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to login. Please try again."
      );

    } finally {

      setBusy(false);

    }
  }


  return (

    <div className="min-h-screen bg-[#0b1020] flex items-center justify-center p-6 text-white">

      <div className="w-full max-w-md">

        <div className="text-center mb-8">

          <div className="bg-violet-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">

            <Ticket size={32} />

          </div>

          <h1 className="text-3xl font-bold">
            Welcome back
          </h1>

          <p className="text-slate-400 mt-2">
            Sign in to your EventHub account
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

            <label
              htmlFor="email"
              className="block text-sm mb-2"
            >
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
                className="w-full bg-[#0b1020] border border-slate-700 rounded-lg py-3 pl-11 pr-4 outline-none focus:border-violet-500"
              />

            </div>

          </div>


          <div>

            <label
              htmlFor="password"
              className="block text-sm mb-2"
            >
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
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full bg-[#0b1020] border border-slate-700 rounded-lg py-3 pl-11 pr-4 outline-none focus:border-violet-500"
              />

            </div>

          </div>


          <button
            type="submit"
            disabled={busy}
            className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 rounded-lg py-3 font-semibold flex items-center justify-center gap-2"
          >

            {busy ? "Signing in..." : "Sign In"}

            <ArrowRight size={18} />

          </button>


          <p className="text-center text-sm text-slate-400">

            Don't have an account?{" "}

            <Link
              to="/register"
              className="text-violet-400 hover:underline"
            >
              Register
            </Link>

          </p>

        </form>

      </div>

    </div>

  );

}
