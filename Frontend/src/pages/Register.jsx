import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEnvelope, FaLock, FaPhone, FaUser } from "react-icons/fa";

import api from "../services/api";

const getRegistrationErrorMessage = (error) => {
  if (!error.response) {
    return "Could not reach the backend. Check VITE_API_URL, Render status, and CORS settings.";
  }

  const data = error.response.data;

  if (typeof data === "string") {
    return data;
  }

  return (
    data?.detail ||
    data?.non_field_errors?.[0] ||
    data?.username?.[0] ||
    data?.email?.[0] ||
    data?.phone?.[0] ||
    data?.password?.[0] ||
    data?.error ||
    `Registration failed (${error.response.status}). Please check your details.`
  );
};

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    password: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");

    try {
      await api.post("/users/register/", formData);
      navigate("/");
    } catch (error) {
      setErrorMessage(getRegistrationErrorMessage(error));
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#edf4ff] px-5 py-8 text-slate-950">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_26px_70px_rgba(42,91,166,0.18)] lg:grid-cols-[0.9fr_1.1fr]">
          <section className="p-6 sm:p-10">
            <div className="mb-10 flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#075dea] text-white">
                <FaUser />
              </div>
              <div>
                <p className="text-3xl font-black text-[#075dea]">Credixa</p>
                <p className="text-sm font-semibold text-slate-500">Smart. Secure. Simple.</p>
              </div>
            </div>

            <h1 className="text-4xl font-black tracking-tight">
              Create your <span className="text-[#075dea]">account</span>
            </h1>
            <p className="mt-3 text-base font-medium text-slate-500">
              Sign up to receive a Credixa bank account and start managing your money.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              {[
                ["username", "text", "Username", FaUser],
                ["email", "email", "Email", FaEnvelope],
                ["phone", "tel", "Phone", FaPhone],
                ["password", "password", "Password", FaLock],
              ].map(([name, type, placeholder, Icon]) => (
                <label
                  key={name}
                  className="flex h-14 items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-500 transition focus-within:border-[#075dea] focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100"
                >
                  <Icon className="text-[#075dea]" />
                  <input
                    type={type}
                    name={name}
                    placeholder={placeholder}
                    value={formData[name]}
                    onChange={handleChange}
                    className="h-full min-w-0 flex-1 bg-transparent text-base font-semibold text-slate-800 outline-none placeholder:text-slate-400"
                    autoComplete={name === "password" ? "new-password" : name}
                    required
                  />
                </label>
              ))}

              {errorMessage && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                  {errorMessage}
                </p>
              )}

              <button
                disabled={loading}
                className="h-14 w-full rounded-xl bg-[#075dea] text-base font-black text-white shadow-[0_16px_32px_rgba(7,93,234,0.24)] transition hover:bg-[#004ed0] disabled:bg-slate-400"
              >
                {loading ? "Creating..." : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm font-semibold text-slate-500">
              Already have an account?{" "}
              <Link to="/" className="text-[#075dea] hover:underline">
                Login
              </Link>
            </p>
          </section>

          <section className="hidden bg-[radial-gradient(circle_at_35%_45%,#ffffff,#dce8ff_42%,#c7dcff)] p-10 lg:flex lg:items-center lg:justify-center">
            <div className="max-w-md rounded-[32px] bg-[#075dea] p-8 text-white shadow-[0_32px_70px_rgba(0,61,176,0.34)]">
              <p className="text-sm font-black uppercase tracking-[0.18em] text-cyan-200">
                New user account
              </p>
              <h2 className="mt-5 text-4xl font-black">
                Your secure wallet starts here.
              </h2>
              <p className="mt-5 text-base font-medium leading-7 text-blue-50">
                Registration automatically creates your first Credixa account,
                ready for deposits, withdrawals, transfers, and receipts.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
