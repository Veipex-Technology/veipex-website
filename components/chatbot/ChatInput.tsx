"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";

interface Props {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled = false }: Props) {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = message.trim();

    if (!value || disabled) return;

    onSend(value);
    setMessage("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "13px 14px",
        backgroundColor: "#ffffff",
      }}
    >
      <input
        type="text"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Ask Veipex anything..."
        maxLength={2000}
        disabled={disabled}
        style={{
          flex: 1,
          minWidth: 0,
          border: "1px solid #e6e3ed",
          borderRadius: "25px",
          padding: "12px 15px",
          fontSize: "12px",
          outline: "none",
          backgroundColor: "#F8F7FB",
          color: "#29243C",
          fontFamily: "inherit",
        }}
      />

      <button
        type="submit"
        disabled={disabled || !message.trim()}
        aria-label="Send message"
        style={{
          width: "42px",
          height: "42px",
          minWidth: "42px",
          borderRadius: "50%",
          border: "none",
          backgroundColor: "#5A43C1",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          opacity: disabled || !message.trim() ? 0.5 : 1,
        }}
      >
        <Send size={17} />
      </button>
    </form>
  );
}
