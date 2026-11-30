import {
  useCallback,
  useEffect,
  useState,
} from "react";
import api from "../../api/axios";
import {
  getNextDates,
  formatDateParts,
  formatHour,
} from "../../utils/dateTime";

const dates = getNextDates(14);

const AdminSlots = () => {
  const [date, setDate] = useState(dates[0]);
  const [slots, setSlots] = useState([]);
  const [slotStart, setSlotStart] = useState(null);
  const [reason, setReason] = useState("");
  const [blocks, setBlocks] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadSlots = useCallback(async () => {
    const res = await api.get("/slots", {
      params: {
        date,
      },
    });

    setSlots(res.data.slots);
  }, [date]);

  const loadBlocks = useCallback(async () => {
    const res = await api.get("/admin/blocks");

    setBlocks(res.data.blocks);
  }, []);

  useEffect(() => {
    setSlotStart(null);
    loadSlots().catch(() => setError("Could not load slots"));
  }, [loadSlots]);

  useEffect(() => {
    loadBlocks().catch(() => setError("Could not load blocks"));
  }, [loadBlocks]);

  const refresh = async () => {
    await Promise.all([loadSlots(), loadBlocks()]);
  };

  const handleBlock = async () => {
    if (slotStart === null) {
      return setError("Select a free slot to block");
    }

    setBusy(true);
    setError("");

    try {
      await api.post("/admin/blocks", {
        date,
        slotStart,
        reason,
      });
      setSlotStart(null);
      setReason("");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      await refresh();
      setBusy(false);
    }
  };

  const handleUnblock = async (id) => {
    setError("");

    try {
      await api.delete(`/admin/blocks/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      await refresh();
    }
  };

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h2 className="font-medium">Block a slot</h2>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {dates.map((d) => {
            const parts = formatDateParts(d);

            return (
              <button
                key={d}
                onClick={() => setDate(d)}
                className={`shrink-0 w-16 rounded-xl border py-2 text-center ${
                  d === date
                    ? "bg-green-600 text-white border-green-600"
                    : "bg-white border-slate-300"
                }`}
              >
                <div className="text-xs">{parts.weekday}</div>
                <div className="text-lg font-semibold">{parts.day}</div>
                <div className="text-xs">{parts.month}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {slots.map((slot) => {
            const free = slot.status === "free";

            return (
              <button
                key={slot.slotStart}
                disabled={!free}
                onClick={() => setSlotStart(slot.slotStart)}
                className={`rounded-xl border px-2 py-3 text-sm ${
                  slot.slotStart === slotStart
                    ? "bg-red-600 text-white border-red-600"
                    : free
                      ? "bg-white border-green-600 text-green-700"
                      : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                }`}
              >
                <div>{formatHour(slot.slotStart)}</div>
                {!free && <div className="text-xs capitalize">{slot.status}</div>}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            className="flex-1 border border-slate-300 rounded-xl px-3 py-2 outline-none focus:border-green-600"
            maxLength={100}
            placeholder="Reason (e.g. Tournament, maintenance)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <button
            onClick={handleBlock}
            disabled={busy}
            className="bg-red-600 hover:bg-red-700 text-white rounded-xl px-5 py-2 disabled:opacity-60"
          >
            Block slot
          </button>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </section>

      <section className="space-y-3">
        <h2 className="font-medium">Blocked slots</h2>
        {blocks.length === 0 && <p className="text-slate-500">No blocked slots.</p>}

        {blocks.map((block) => {
          const parts = formatDateParts(block.date);

          return (
            <div
              key={block._id}
              className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-medium">
                  {parts.weekday}, {parts.day} {parts.month} ·{" "}
                  {formatHour(block.slotStart)}
                </p>
                {block.reason && (
                  <p className="text-sm text-slate-500">{block.reason}</p>
                )}
              </div>
              <button
                onClick={() => handleUnblock(block._id)}
                className="border border-slate-300 rounded-xl px-4 py-2 text-sm hover:bg-slate-100"
              >
                Unblock
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
};

export default AdminSlots;