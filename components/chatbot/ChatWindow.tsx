"use client";

import { useEffect, useRef } from "react";
import { Bot, X, Sparkles, MessageCircle } from "lucide-react";

import ChatInput from "./ChatInput";
import ChatMessage, { type ChatMessageData } from "./ChatMessage";

interface Props {
  messages: ChatMessageData[];
  isLoading: boolean;
  onSend: (message: string) => void;
  onClose: () => void;
}

const suggestions = [
  "What products does Veipex offer?",
  "Tell me about your technologies.",
  "What services do you provide?",
  "Who are your partners?",
];

export default function ChatWindow({
  messages,
  isLoading,
  onSend,
  onClose,
}: Props) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  return (
    <div
      style={{
        position: "fixed",
        right: "24px",
        bottom: "105px",
        width: "380px",
        height: "min(590px, calc(100dvh - 130px))",
        maxWidth: "calc(100vw - 32px)",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#ffffff",
        borderRadius: "20px",
        overflow: "hidden",
        boxShadow: "0 12px 50px rgba(20, 20, 50, 0.20)",
        border: "1px solid #eeeeF4",
        zIndex: 999998,
        fontFamily: "var(--font-poppins), sans-serif",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          background: "linear-gradient(135deg, #5A43C1, #4933A7)",
          color: "#ffffff",
          padding: "17px 18px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: "42px",
            height: "42px",
            borderRadius: "50%",
            backgroundColor: "rgba(255,255,255,0.18)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Bot size={25} />
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "16px", fontWeight: 700 }}>
            Veipex AI Assistant
          </div>

          <div
            style={{
              fontSize: "11px",
              opacity: 0.85,
              marginTop: "3px",
            }}
          >
            <span style={{ color: "#75F0B1" }}>●</span> Online · Here to help
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          style={{
            background: "transparent",
            color: "#ffffff",
            border: "none",
            cursor: "pointer",
            padding: "6px",
            display: "flex",
          }}
        >
          <X size={23} />
        </button>
      </div>

      {/* CHAT BODY */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          padding: "20px 15px",
          backgroundColor: "#ffffff",
        }}
      >
        {/* Welcome label */}
        <div
          style={{
            textAlign: "center",
            color: "#999",
            fontSize: "11px",
            marginBottom: "20px",
          }}
        >
          Welcome to Veipex Support
        </div>

        {messages.map((message, index) => (
          <ChatMessage key={index} message={message} />
        ))}

        {isLoading && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "9px",
              marginBottom: "18px",
              color: "#777",
              fontSize: "13px",
            }}
          >
            <Bot size={19} color="#5A43C1" />
            Veipex AI is typing...
          </div>
        )}

        {/* Suggested questions */}
        {messages.length === 1 && !isLoading && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "9px",
              marginTop: "28px",
            }}
          >
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => onSend(suggestion)}
                style={{
                  backgroundColor: "#ffffff",
                  color: "#5A43C1",
                  border: "1px solid #5A43C1",
                  borderRadius: "12px",
                  padding: "10px 14px",
                  fontSize: "12px",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  textAlign: "left",
                  maxWidth: "100%",
                }}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* FOOTER INPUT */}
      <div
        style={{
          borderTop: "1px solid #eeeeF4",
          backgroundColor: "#ffffff",
          flexShrink: 0,
        }}
      >
        <ChatInput onSend={onSend} disabled={isLoading} />

        <div
          style={{
            textAlign: "center",
            color: "#aaa",
            fontSize: "10px",
            padding: "0 0 9px",
          }}
        >
          Powered by Veipex AI
        </div>
      </div>
    </div>
  );
}
