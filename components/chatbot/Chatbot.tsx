"use client";

import { useState } from "react";
import { MessageCircle, X } from "lucide-react";

import ChatWindow from "./ChatWindow";

import type { ChatMessageData, ChatSource } from "./ChatMessage";

interface ChatApiResponse {
  success: boolean;
  answer?: string;
  error?: string;
  sources?: ChatSource[];
}

const initialMessage: ChatMessageData = {
  role: "assistant",
  content:
    "Hello! 👋 Welcome to Veipex.\n\nI'm your AI assistant. I can help you explore our products, services, technologies, vendors, and partners.\n\nHow can I help you today?",
};

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState<ChatMessageData[]>([initialMessage]);

  const [isLoading, setIsLoading] = useState(false);

  async function sendMessage(message: string) {
    if (isLoading || !message.trim()) return;

    const userMessage: ChatMessageData = {
      role: "user",
      content: message,
    };

    const history = messages
      .filter((item) => item !== initialMessage)
      .slice(-8)
      .map((item) => ({
        role: item.role,
        content: item.content,
      }));

    setMessages((previous) => [...previous, userMessage]);

    setIsLoading(true);

    try {
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          history,
        }),
      });

      const data = (await response.json()) as ChatApiResponse;

      if (!response.ok || !data.success || !data.answer) {
        throw new Error(data.error || "Unable to get an answer.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.answer!,
          sources: data.sources || [],
        },
      ]);
    } catch (error) {
      console.error("Chatbot request failed:", error);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "Sorry, something went wrong. Please try again in a moment or contact our team.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {isOpen && (
        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          onSend={sendMessage}
          onClose={() => setIsOpen(false)}
        />
      )}

      {/* Veipex AI Floating Button */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={
          isOpen ? "Close Veipex AI Assistant" : "Open Veipex AI Assistant"
        }
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          left: "auto",
          top: "auto",
          zIndex: 999999,
          width: "64px",
          height: "64px",
          minWidth: "64px",
          minHeight: "64px",
          borderRadius: "50%",
          backgroundColor: "#5A43C1",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 8px 25px rgba(90, 67, 193, 0.4)",
          border: "none",
          cursor: "pointer",
          transition: "transform 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.08)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
        }}
      >
        {isOpen ? <X size={28} /> : <MessageCircle size={29} />}
      </button>
    </>
  );
}
