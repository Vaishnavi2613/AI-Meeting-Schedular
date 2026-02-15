import { useState } from "react";
import axios from "axios";
import "./Chat.css";

function Chat() {
  const [msg, setMsg] = useState("");
  const [reply, setReply] = useState("");
  const [email, setEmail] = useState("");
  const [askEmail, setAskEmail] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const sendMessage = () => {
    if (msg.toLowerCase().includes("schedule")) {
      setReply("Please enter your email to receive the invite 📧");
      setAskEmail(true);
    }
  };

  const submitEmail = () => {
    setAskEmail(false);
    setShowCalendar(true);
    setReply("Select date & time");
  };

  const confirmMeeting = async () => {
    try {
      const res = await axios.post("http://localhost:5000/schedule", {
        name: "Guest User",
        email,
        date,
        time,
      });

      setReply("Meeting scheduled! Link: " + res.data.meetLink);
      setShowCalendar(false);
    } catch (err) {
      setReply("Error scheduling meeting");
    }
  };

  return (
    <div className="container">
      <h1>AI Scheduling Assistant</h1>

      {/* CHAT INPUT */}
      <div className="chat-box">
        <input
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="Type: schedule meeting"
        />
        <button onClick={sendMessage}>Send</button>
      </div>

      {reply && <p>{reply}</p>}

      {/* EMAIL INPUT */}
      {askEmail && (
        <div className="calendar-box">
          <input
            placeholder="Enter your email"
            onChange={(e) => setEmail(e.target.value)}
          />
          <button onClick={submitEmail}>Submit Email</button>
        </div>
      )}

      {/* CALENDAR INPUT */}
      {showCalendar && (
        <div className="calendar-box">
          <input type="date" onChange={(e) => setDate(e.target.value)} />
          <input type="time" onChange={(e) => setTime(e.target.value)} />
          <button onClick={confirmMeeting}>Confirm Meeting</button>
        </div>
      )}
    </div>
  );
}

export default Chat;
