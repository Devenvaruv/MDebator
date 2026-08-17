"use client";

import { useState } from "react";

export function CopyPromptText({
  children,
  prompt,
  label
}: {
  children: React.ReactNode;
  prompt: string;
  label: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copyPrompt() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(prompt);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = prompt;
        textArea.setAttribute("readonly", "");
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLParagraphElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      void copyPrompt();
    }
  }

  return (
    <p
      className="copy-prompt-text"
      role="button"
      tabIndex={0}
      title={copied ? "Copied" : label}
      aria-label={label}
      aria-live="polite"
      onClick={() => void copyPrompt()}
      onKeyDown={handleKeyDown}
    >
      {children}
      <span className="copy-prompt-status">{copied ? "Copied" : ""}</span>
    </p>
  );
}
