import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaEnvelope,
  FaKey,
  FaMapMarkerAlt,
  FaPhone,
  FaShieldAlt,
  FaUser,
} from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import ThemeToggle from "../components/ThemeToggle";
import api from "../services/api";
import { showToast } from "../services/toast";
import { AuthContext } from "../context/AuthContext";

const emptyProfile = {
  username: "",
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  address: "",
};

const emptyPasswords = {
  current_password: "",
  new_password: "",
  confirm_password: "",
};

const errorMessage = (error, fallback) => {
  const data = error.response?.data;
  if (!data) return fallback;

  const firstValue = Object.values(data)[0];
  if (Array.isArray(firstValue)) return firstValue[0];
  if (typeof firstValue === "string") return firstValue;
  return fallback;
};

export default function Settings() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [profile, setProfile] = useState(emptyProfile);
  const [passwords, setPasswords] = useState(emptyPasswords);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function fetchProfile() {
      try {
        const response = await api.get("/users/profile/");
        if (mounted) setProfile({ ...emptyProfile, ...response.data });
      } catch {
        showToast("Could not load your profile.", "error");
      } finally {
        if (mounted) setProfileLoading(false);
      }
    }

    fetchProfile();
    return () => {
      mounted = false;
    };
  }, []);

  const updateProfileField = (event) => {
    setProfile((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const updatePasswordField = (event) => {
    setPasswords((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileSaving(true);

    try {
      const response = await api.patch("/users/profile/", profile);
      setProfile({ ...emptyProfile, ...response.data });
      showToast("Profile updated successfully.", "success");
      window.dispatchEvent(new Event("profile:updated"));
    } catch (error) {
      showToast(errorMessage(error, "Profile update failed."), "error");
    } finally {
      setProfileSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordSaving(true);

    try {
      await api.post("/users/change-password/", passwords);
      setPasswords(emptyPasswords);
      showToast("Password changed. Please sign in again.", "success");
      logout();
      navigate("/");
    } catch (error) {
      showToast(errorMessage(error, "Password change failed."), "error");
    } finally {
      setPasswordSaving(false);
    }
  };

  const fieldClass =
    "mt-2 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-[#075dea] focus:bg-white focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white";

  return (
    <div className="min-h-screen bg-[#eef4fb] text-slate-950 dark:bg-slate-950 dark:text-white md:flex">
      <Sidebar />
      <div className="min-w-0 flex-1 p-4 md:p-6 xl:p-8">
        <Topbar />

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)]">
          <form
            onSubmit={saveProfile}
            className="rounded-xl border border-white/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-[#075dea] dark:bg-blue-500/15">
                <FaUser />
              </div>
              <div>
                <p className="text-sm font-bold text-[#075dea]">Personal details</p>
                <h2 className="text-2xl font-black">Your profile</h2>
              </div>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-bold text-slate-600 dark:text-slate-300">
                Username
                <input name="username" value={profile.username} onChange={updateProfileField} required disabled={profileLoading} className={fieldClass} />
              </label>
              <label className="text-sm font-bold text-slate-600 dark:text-slate-300">
                Email
                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-slate-400" />
                  <input type="email" name="email" value={profile.email} onChange={updateProfileField} required disabled={profileLoading} className={`${fieldClass} pl-11`} />
                </div>
              </label>
              <label className="text-sm font-bold text-slate-600 dark:text-slate-300">
                First name
                <input name="first_name" value={profile.first_name} onChange={updateProfileField} disabled={profileLoading} className={fieldClass} />
              </label>
              <label className="text-sm font-bold text-slate-600 dark:text-slate-300">
                Last name
                <input name="last_name" value={profile.last_name} onChange={updateProfileField} disabled={profileLoading} className={fieldClass} />
              </label>
              <label className="text-sm font-bold text-slate-600 dark:text-slate-300 sm:col-span-2">
                Phone
                <div className="relative">
                  <FaPhone className="absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-slate-400" />
                  <input name="phone" value={profile.phone} onChange={updateProfileField} required disabled={profileLoading} className={`${fieldClass} pl-11`} />
                </div>
              </label>
              <label className="text-sm font-bold text-slate-600 dark:text-slate-300 sm:col-span-2">
                Address
                <div className="relative">
                  <FaMapMarkerAlt className="absolute left-4 top-6 text-slate-400" />
                  <textarea name="address" value={profile.address || ""} onChange={updateProfileField} disabled={profileLoading} rows={3} className={`${fieldClass} h-auto py-3 pl-11`} />
                </div>
              </label>
            </div>

            <button type="submit" disabled={profileSaving || profileLoading} className="mt-6 h-12 rounded-lg bg-[#075dea] px-6 font-bold text-white disabled:bg-slate-400">
              {profileSaving ? "Saving..." : "Save profile"}
            </button>
          </form>

          <div className="space-y-6">
            <form onSubmit={changePassword} className="rounded-xl border border-white/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-4">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <FaShieldAlt />
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">Account security</p>
                  <h2 className="text-2xl font-black">Change password</h2>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {[
                  ["current_password", "Current password"],
                  ["new_password", "New password"],
                  ["confirm_password", "Confirm new password"],
                ].map(([name, label]) => (
                  <label key={name} className="block text-sm font-bold text-slate-600 dark:text-slate-300">
                    {label}
                    <div className="relative">
                      <FaKey className="absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-slate-400" />
                      <input type="password" name={name} value={passwords[name]} onChange={updatePasswordField} required autoComplete={name === "current_password" ? "current-password" : "new-password"} className={`${fieldClass} pl-11`} />
                    </div>
                  </label>
                ))}
              </div>

              <p className="mt-4 text-xs leading-5 text-slate-500">
                Use at least 8 characters and avoid common or entirely numeric passwords.
              </p>
              <button type="submit" disabled={passwordSaving} className="mt-5 h-12 w-full rounded-lg bg-slate-950 font-bold text-white disabled:bg-slate-400 dark:bg-white dark:text-slate-950">
                {passwordSaving ? "Updating..." : "Update password"}
              </button>
            </form>

            <div className="rounded-xl border border-white/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-black">Appearance</h2>
              <p className="mt-1 text-sm text-slate-500">Choose the theme that feels best.</p>
              <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 p-4 dark:bg-slate-950">
                <span className="font-bold">Dark mode</span>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
