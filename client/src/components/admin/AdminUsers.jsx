import {
  useCallback,
  useEffect,
  useState,
} from "react";
import api from "../../api/axios";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      const res = await api.get("/admin/users", {
        params: {
          search: query || undefined,
        },
      });

      setUsers(res.data.users);
    } catch {
      setError("Could not load users");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleSearch = (e) => {
    e.preventDefault();
    setQuery(input.trim());
  };

  const handleRemove = async (user) => {
    if (!window.confirm(`Remove ${user.name}? Their upcoming matches will be cancelled.`)) {
      return;
    }

    setError("");

    try {
      await api.delete(`/admin/users/${user._id}`);
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="space-y-3">
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          className="flex-1 border border-slate-300 rounded-xl px-3 py-2 outline-none focus:border-green-600"
          placeholder="Search by name or CMS ID"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="border border-slate-300 rounded-xl px-4 hover:bg-slate-100">
          Search
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {loading && <p className="text-slate-500">Loading...</p>}
      {!loading && users.length === 0 && (
        <p className="text-slate-500">No users found.</p>
      )}

      {users.map((user) => (
        <div
          key={user._id}
          className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3"
        >
          <div>
            <p className="font-medium">
              {user.name}
              {user.role === "admin" && (
                <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-lg">
                  Admin
                </span>
              )}
            </p>
            <p className="text-sm text-slate-500">
              {user.cmsId} · {user.program} · Batch {user.batch}
            </p>
          </div>

          {user.role !== "admin" && (
            <button
              onClick={() => handleRemove(user)}
              className="border border-red-300 text-red-600 hover:bg-red-50 rounded-xl px-4 py-2 text-sm"
            >
              Remove
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default AdminUsers;