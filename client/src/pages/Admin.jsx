import { useState } from "react";
import AdminMatches from "../components/admin/AdminMatches";
import AdminSlots from "../components/admin/AdminSlots";
import AdminUsers from "../components/admin/AdminUsers";

const TABS = [
  {
    key: "matches",
    label: "Matches",
  },
  {
    key: "slots",
    label: "Slots",
  },
  {
    key: "users",
    label: "Users",
  },
];

const Admin = () => {
  const [tab, setTab] = useState("matches");

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5">
      <h1 className="font-display text-4xl tracking-wide text-green-700">
        Admin panel
      </h1>

      <div className="grid grid-cols-3 gap-3 max-w-md">
        {TABS.map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={`rounded-xl border py-2 ${
              tab === item.key
                ? "bg-green-600 text-white border-green-600"
                : "bg-white border-slate-300"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "matches" && <AdminMatches />}
      {tab === "slots" && <AdminSlots />}
      {tab === "users" && <AdminUsers />}
    </div>
  );
};

export default Admin;