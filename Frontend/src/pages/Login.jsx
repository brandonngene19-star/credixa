import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaCreditCard,
  FaEye,
  FaEyeSlash,
  FaGoogle,
  FaLock,
  FaShieldAlt,
  FaUser,
} from "react-icons/fa";

import api from "../services/api";

import { AuthContext } from "../context/AuthContext";

export default function Login() {

  const navigate = useNavigate();

  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,

      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {
      setErrorMessage("");

      const response = await api.post(
        "/users/login/",
        {
          ...formData,
          username: formData.username.trim(),
        }
      );

      login({
        access: response.data.access,
        refresh: response.data.refresh,
      });

      navigate("/dashboard");

    } catch (error) {
      const message =
        error.response?.data?.detail ||
        error.response?.data?.username?.[0] ||
        error.response?.data?.password?.[0] ||
        "Could not reach the backend. Make sure Django is running on port 8000.";

      setErrorMessage(message);

      console.log(error);
    }
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#edf4ff] text-slate-950">
      <main className="grid min-h-screen grid-cols-1 lg:grid-cols-[0.88fr_1.12fr]">
        <section className="flex items-center justify-center px-5 py-8 sm:px-8 lg:px-12">
          <div className="w-full max-w-[520px] rounded-[28px] border border-white/80 bg-white px-6 py-8 shadow-[0_26px_70px_rgba(42,91,166,0.18)] sm:px-12 sm:py-12">
            <div className="mb-16 flex items-center gap-4">
              <div className="relative h-16 w-16">
                <div className="absolute inset-0 rounded-full border-[14px] border-[#075dea]" />
                <div className="absolute right-0 top-1/2 h-9 w-9 -translate-y-1/2 rounded-l-full bg-white" />
                <div className="absolute bottom-1 left-2 h-5 w-5 rounded-full bg-[#003b9f]" />
              </div>
              <div>
                <p className="text-4xl font-extrabold leading-none text-[#075dea]">
                  Credixa
                </p>
                <p className="mt-2 text-base font-semibold text-slate-800">
                  Smart. Secure. Simple.
                </p>
              </div>
            </div>

            <div className="mb-8">
              <h1 className="text-5xl font-extrabold tracking-normal text-slate-950">
                Credixa <span className="text-[#075dea]">Login</span>
              </h1>
              <p className="mt-4 text-lg font-medium text-slate-500">
                Welcome back! Please log in to your account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="flex h-16 items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 text-slate-500 shadow-[0_8px_20px_rgba(15,23,42,0.04)] focus-within:border-[#075dea] focus-within:ring-4 focus-within:ring-blue-100">
                <FaUser className="h-6 w-6 shrink-0 text-[#075dea]" />
                <input
                  type="text"
                  name="username"
                  placeholder="Username or email"
                  value={formData.username}
                  onChange={handleChange}
                  className="h-full min-w-0 flex-1 bg-transparent text-lg font-semibold text-slate-800 outline-none placeholder:text-slate-400"
                  autoComplete="username"
                />
              </label>

              <label className="flex h-16 items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 text-slate-500 shadow-[0_8px_20px_rgba(15,23,42,0.04)] focus-within:border-[#075dea] focus-within:ring-4 focus-within:ring-blue-100">
                <FaLock className="h-6 w-6 shrink-0 text-[#075dea]" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  className="h-full min-w-0 flex-1 bg-transparent text-lg font-semibold text-slate-800 outline-none placeholder:text-slate-400"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-[#075dea]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </label>

              {errorMessage && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                  {errorMessage}
                </p>
              )}

              <button className="h-16 w-full rounded-xl bg-[#075dea] text-lg font-bold text-white shadow-[0_16px_32px_rgba(7,93,234,0.28)] transition hover:bg-[#004ed0] focus:outline-none focus:ring-4 focus:ring-blue-200">
                Login
              </button>
            </form>

            <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-center">
              <p className="text-sm font-semibold text-slate-600">
                New to Credixa?
              </p>
              <Link
                to="/register"
                className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-xl border border-[#075dea] bg-white text-base font-black text-[#075dea] transition hover:bg-[#075dea] hover:text-white"
              >
                Create account
              </Link>
            </div>

            <div className="my-8 flex items-center gap-6 text-sm font-semibold text-slate-400">
              <span className="h-px flex-1 bg-slate-200" />
              or
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <button className="flex h-16 w-full items-center justify-center gap-4 rounded-xl border border-slate-200 bg-white text-lg font-bold text-slate-800 shadow-[0_8px_20px_rgba(15,23,42,0.04)] transition hover:border-slate-300 hover:bg-slate-50">
              <FaGoogle className="text-2xl text-[#4285f4]" />
               <a href="https://accounts.google.com" target="_blank" rel="noopener noreferrer">
                      Continue With Gmail
                  </a>
            </button>
          </div>
        </section>

        <section className="relative hidden min-h-screen items-center justify-center overflow-hidden px-10 lg:flex">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_34%_50%,rgba(255,255,255,0.95),rgba(220,232,255,0.75)_36%,rgba(209,224,253,0.9)_76%)]" />
          <div className="absolute right-20 top-24 grid grid-cols-4 gap-5 opacity-45">
            {Array.from({ length: 12 }).map((_, index) => (
              <span key={index} className="h-2.5 w-2.5 rounded-full bg-[#6f98e7]" />
            ))}
          </div>

          <div className="relative h-[620px] w-full max-w-[760px]">
            <div className="absolute bottom-8 left-1/2 h-28 w-[520px] -translate-x-1/2 rounded-[40px] bg-[#075dea] shadow-[0_40px_70px_rgba(0,61,176,0.34)]">
              <div className="absolute inset-3 rounded-[32px] border-4 border-cyan-300/80" />
            </div>
            <div className="absolute bottom-24 left-1/2 h-28 w-[420px] -translate-x-1/2 rounded-[26px] bg-white shadow-[0_22px_46px_rgba(36,78,143,0.22)]" />

            <div className="absolute left-16 top-48 h-56 w-80 rotate-[-9deg] rounded-[22px] bg-[#075dea] p-8 text-white shadow-[0_28px_55px_rgba(0,72,193,0.32)]">
              <FaCreditCard className="mb-9 text-5xl text-white/80" />
              <p className="font-mono text-2xl tracking-[0.14em] text-white/95">
                5248 4330
              </p>
              <p className="mt-2 font-mono text-2xl tracking-[0.14em] text-white/95">
                5214 1287
              </p>
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-white/70">
                Valid thru
              </p>
              <p className="font-mono text-xl text-white/95">12/28</p>
            </div>

            <div className="absolute right-10 top-20 grid h-[430px] w-[360px] place-items-center rounded-[42%_42%_48%_48%/16%_16%_54%_54%] bg-[#075dea] shadow-[0_38px_70px_rgba(0,61,176,0.38)]">
              <div className="absolute inset-8 rounded-[42%_42%_48%_48%/16%_16%_54%_54%] border-4 border-cyan-300/80" />
              <div className="grid h-40 w-44 place-items-center rounded-3xl bg-white shadow-[0_22px_34px_rgba(0,38,111,0.22)]">
                <FaLock className="text-7xl text-[#075dea]" />
              </div>
            </div>

            <div className="absolute bottom-0 left-28 grid h-28 w-28 rotate-[-13deg] place-items-center rounded-3xl bg-white shadow-[0_18px_34px_rgba(42,91,166,0.18)]">
              <FaUser className="text-5xl text-[#075dea]" />
            </div>

            <div className="absolute right-20 top-14 text-cyan-300/80">
              <FaShieldAlt className="text-5xl" />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
