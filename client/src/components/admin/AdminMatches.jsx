import {
  useCallback,
  useEffect,
  useState,
} from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import StatusBadge from "../StatusBadge";
import {
  formatDateParts,
  formatHour,
} from "../../utils/dateTime";

const AdminMatches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMatches = useCallback(async () => {
    try {
      const res = await api.get("/matches");

      setMatches(res.data.matches);
    } catch {
      setError("Could not load matches");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this match?")) {
      return;
    }

    setError("");

    try {
      await api.delete(`/matches/${id}`);
      await loadMatches();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  if (loading) {
    return <p className="text-slate-500">Loading...</p>;
  }

  return (
    <div className="space-y-3">
      {error && <p className="text-sm text-red-600">{error}</p>}
      {matches.length === 0 && (
        <p className="text-slate-500">No upcoming matches.</p>
      )}

      {matches.map((match) => {
        const parts = formatDateParts(match.date);

        return (
          <div
            key={match._id}
            className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-medium">
                  {parts.weekday}, {parts.day} {parts.month} ·{" "}
                  {formatHour(match.slotStart)}
                </p>
                <StatusBadge status={match.status} />
              </div>
              <p className="text-sm text-slate-500">
                Posted by {match.createdBy} · Team A {match.teamACount}/6 · Team B{" "}
                {match.teamBCount}/6
              </p>
            </div>

            <div className="flex gap-2">
              <Link
                to={`/matches/${match._id}`}
                className="border border-slate-300 rounded-xl px-4 py-2 text-sm hover:bg-slate-100"
              >
                View
              </Link>
              <button
                onClick={() => handleCancel(match._id)}
                className="bg-red-600 hover:bg-red-700 text-white rounded-xl px-4 py-2 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AdminMatches;