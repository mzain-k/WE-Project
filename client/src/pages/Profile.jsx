import {
  useEffect,
  useState,
} from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import {
  BATCHES,
  PROGRAMS,
} from "../utils/constants";

const inputClass =
  "w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-green-600 bg-white";

const Profile = () => {
  const {
    user,
    updateUser,
    logout,
  } = useAuth();
  const [form, setForm] = useState({
    name: user.name,
    batch: user.batch,
    program: user.program,
  });
  const [editing, setEditing] = useState(false);
  const [stats, setStats] = useState({
    played: 0,
    upcoming: 0,
    posted: 0,
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get("/matches/mine")
      .then((res) => {
        const matches = res.data.matches;

        setStats({
          played: matches.filter((m) => m.status === "completed" && m.myPlayer).length,
          upcoming: matches.filter((m) => ["open", "full"].includes(m.status)).length,
          posted: matches.filter((m) => m.role === "poster" && m.status !== "cancelled").length,
        });
      })
      .catch(() => {});
  }, []);

  const set = (key) => (e) => {
    setForm({
      ...form,
      [key]: e.target.value,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      const res = await api.patch("/auth/me", form);

      updateUser(res.data.user);
      setEditing(false);
      setMessage("Profile updated");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-4 sm:p-6 space-y-5">
      <h1 className="font-display text-4xl tracking-wide text-green-700">
        Profile
      </h1>

      <div className="grid grid-cols-3 gap-3">
        {[
          ["Played", stats.played],
          ["Upcoming", stats.upcoming],
          ["Posted", stats.posted],
        ].map(([label, value]) => (
          <div
            key={label}
            className="bg-white border border-slate-200 rounded-2xl py-4 text-center"
          >
            <p className="text-2xl font-semibold">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        {editing ? (
          <form onSubmit={handleSave} className="space-y-3">
            <input
              className={inputClass}
              placeholder="Full name"
              value={form.name}
              onChange={set("name")}
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                className={inputClass}
                value={form.batch}
                onChange={set("batch")}
              >
                {BATCHES.map((batch) => (
                  <option key={batch}>{batch}</option>
                ))}
              </select>
              <select
                className={inputClass}
                value={form.program}
                onChange={set("program")}
              >
                {PROGRAMS.map((program) => (
                  <option key={program}>{program}</option>
                ))}
              </select>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="border border-slate-300 rounded-xl py-3 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                disabled={busy}
                className="bg-green-600 hover:bg-green-700 text-white rounded-xl py-3 disabled:opacity-60"
              >
                {busy ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-2 text-sm">
            <p className="text-xl font-medium">{user.name}</p>
            <p className="text-slate-500">CMS ID: {user.cmsId}</p>
            <p className="text-slate-500">
              {user.program} · Batch {user.batch}
            </p>
            <p className="text-slate-500 capitalize">Role: {user.role}</p>
            <button
              onClick={() => {
                setMessage("");
                setEditing(true);
              }}
              className="mt-2 border border-slate-300 rounded-xl px-4 py-2 hover:bg-slate-100"
            >
              Edit details
            </button>
          </div>
        )}
        {message && <p className="text-sm text-green-700 mt-3">{message}</p>}
      </div>

      <button
        onClick={logout}
        className="w-full border border-red-300 text-red-600 hover:bg-red-50 rounded-xl py-3"
      >
        Log out
      </button>
    </div>
  );
};

export default Profile;