import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import { getMyId } from "../utils/auth";

const fmt = (d) =>
  new Date(d).toLocaleString("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [checks, setChecks] = useState({}); // { slotId: true/false }
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const myId = getMyId();
  const isHost = event && myId === event.host_id;
  const isConfirmed = event?.status === "confirmed";

  const fetchEvent = async () => {
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data);
    } catch (err) {
      setError(err.response?.data?.message || "이벤트를 불러올 수 없습니다.");
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const toggle = (slotId) =>
    setChecks({ ...checks, [slotId]: !checks[slotId] });

  const handleVote = async () => {
    setMessage("");
    setError("");
    try {
      const votes = event.timeSlots.map((s) => ({
        slotId: s.id,
        available: !!checks[s.id],
      }));
      await api.post(`/events/${id}/vote`, { votes });
      setMessage("투표가 완료됐어요!");
      fetchEvent();
    } catch (err) {
      setError(err.response?.data?.message || "투표 실패 (로그인이 필요해요)");
    }
  };

  const handleConfirm = async (slotId) => {
    if (
      !window.confirm(
        "이 시간으로 확정할까요? 참여자 전원에게 메일이 발송돼요.",
      )
    )
      return;
    setMessage("");
    setError("");
    try {
      await api.patch(`/events/${id}/confirm`, { slotId });
      setMessage("일정이 확정됐고 메일이 발송됐어요!");
      fetchEvent();
    } catch (err) {
      setError(err.response?.data?.message || "확정 실패");
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setMessage("링크가 복사됐어요!");
  };

  if (!event)
    return <p className="p-10 text-center">{error || "불러오는 중..."}</p>;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-10">
      <div className="bg-white p-8 rounded-xl shadow w-full max-w-lg">
        <div className="flex justify-between items-start mb-2">
          <h1 className="text-2xl font-bold">{event.title}</h1>
          <span
            className={`text-xs px-2 py-1 rounded-full ${
              isConfirmed
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {isConfirmed ? "확정" : "투표 중"}
          </span>
        </div>
        <p className="text-sm text-gray-500 mb-1">주최: {event.hostNickname}</p>
        {event.description && (
          <p className="text-gray-700 mb-4">{event.description}</p>
        )}

        <div className="space-y-2 my-4">
          {event.timeSlots.map((slot) => (
            <div
              key={slot.id}
              className="flex items-center justify-between border rounded-lg px-4 py-3"
            >
              <label className="flex items-center gap-3">
                {!isConfirmed && (
                  <input
                    type="checkbox"
                    checked={!!checks[slot.id]}
                    onChange={() => toggle(slot.id)}
                  />
                )}
                <span className="text-sm">
                  {fmt(slot.start_time)} ~ {fmt(slot.end_time)}
                </span>
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-blue-600">
                  {slot.voteCount}명 가능
                </span>
                {isHost && !isConfirmed && (
                  <button
                    onClick={() => handleConfirm(slot.id)}
                    className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                  >
                    확정
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {message && <p className="text-green-600 text-sm mb-2">{message}</p>}
        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

        <div className="flex gap-2">
          {!isConfirmed && (
            <button
              onClick={handleVote}
              className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition"
            >
              투표하기
            </button>
          )}
          <button
            onClick={copyLink}
            className="flex-1 border py-2 rounded-lg hover:bg-gray-50 transition"
          >
            링크 복사
          </button>
        </div>
      </div>
    </div>
  );
}

export default EventDetailPage;
