import { Bot, User, ExternalLink } from "lucide-react";

export interface ChatSource {
  title: string;
  doctype: string;
  url: string | null;
}

export interface ChatMessageData {
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
}

interface Props {
  message: ChatMessageData;
}

export default function ChatMessage({ message }: Props) {
  const isAssistant = message.role === "assistant";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isAssistant ? "flex-start" : "flex-end",
        alignItems: "flex-end",
        gap: "9px",
        marginBottom: "17px",
      }}
    >
      {isAssistant && (
        <div
          style={{
            width: "30px",
            height: "30px",
            minWidth: "30px",
            borderRadius: "50%",
            backgroundColor: "#F0ECFF",
            color: "#5A43C1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Bot size={17} />
        </div>
      )}

      <div
        style={{
          maxWidth: "85%",
          padding: "12px 15px",
          borderRadius: isAssistant
            ? "14px 14px 14px 3px"
            : "14px 14px 3px 14px",
          backgroundColor: isAssistant ? "#F3F1FA" : "#5A43C1",
          color: isAssistant ? "#29243C" : "#ffffff",
          fontSize: "12px",
          lineHeight: 1.8,
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
        }}
      >
        {message.content}

        {isAssistant && message.sources && message.sources.length > 0 && (
          <div
            style={{
              borderTop: "1px solid #ded9ee",
              marginTop: "12px",
              paddingTop: "9px",
            }}
          >
            <div
              style={{
                fontSize: "11px",
                fontWeight: 600,
                marginBottom: "7px",
              }}
            >
              Related Veipex information
            </div>

            {message.sources.map((source, index) => (
              <div
                key={`${source.doctype}-${source.title}-${index}`}
                style={{ marginBottom: "6px" }}
              >
                {source.url ? (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: "#5A43C1",
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      fontSize: "11px",
                    }}
                  >
                    {source.title}
                    <ExternalLink size={11} />
                  </a>
                ) : (
                  <span style={{ fontSize: "11px" }}>{source.title}</span>
                )}

                <div
                  style={{
                    color: "#999",
                    fontSize: "10px",
                  }}
                >
                  {source.doctype}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {!isAssistant && (
        <div
          style={{
            width: "30px",
            height: "30px",
            minWidth: "30px",
            borderRadius: "50%",
            backgroundColor: "#EDEDED",
            color: "#777",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <User size={17} />
        </div>
      )}
    </div>
  );
}
