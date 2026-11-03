import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const emptySlot = { startTime: "", endTime: "" };

// datetime-local 값(2026-07-01T18:00) -> MySQL 형식(2026-07-01 18:00:00)
const toMysql = (v) => v.replace("T", " ") + ":00";

function EventCreatePage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [slots, setSlots] = useState([{ ...emptySlot }]);
  const [error, setError] = useState("");

  const updateSlot = (i, field, value) => {
    setSlots(slots.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));
  };

  const addSlot = () => setSlots([...slots, { ...emptySlot }]);
  const removeSlot = (i) => setSlots(slots.filter((_, idx) => idx !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (slots.some((s) => !s.startTime || !s.endTime)) {
      return setError("모든 시간 후보를 입력해주세요.");
    }
    try {
      const { data } = await api.post("/events", {
        title,
        description,
        timeSlots: slots.map((s) => ({
          startTime: toMysql(s.startTime),
          endTime: toMysql(s.endTime),
        })),
      });
      navigate(`/events/${data.eventId}`);
    } catch (err) {
      setError(err.response?.data?.message || "이벤트 생성 실패");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-10">
      <div className="bg-white p-8 rounded-xl shadow w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-6">새 일정 만들기</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            placeholder="제목 (예: 팀 회식 날짜 정하기)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <textarea
            placeholder="설명 (선택)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded-lg px-4 py-2 h-24 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          <div className="space-y-3">
            <p className="font-semibold">시간 후보</p>
            {slots.map((slot, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="datetime-local"
                  value={slot.startTime}
                  onChange={(e) => updateSlot(i, "startTime", e.target.value)}
                  className="flex-1 border rounded-lg px-2 py-2 text-sm"
                />
                <span>~</span>
                <input
                  type="datetime-local"
                  value={slot.endTime}
                  onChange={(e) => updateSlot(i, "endTime", e.target.value)}
                  className="flex-1 border rounded-lg px-2 py-2 text-sm"
                />
                {slots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSlot(i)}
                    className="text-red-500 px-2"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addSlot}
              className="text-blue-500 text-sm hover:underline"
            >
              + 후보 추가
            </button>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition"
          >
            이벤트 만들기
          </button>
        </form>
      </div>
    </div>
  );
}

export default EventCreatePage;
