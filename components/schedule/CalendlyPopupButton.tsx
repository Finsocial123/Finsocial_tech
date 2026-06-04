"use client";

import React, { useCallback } from "react";
import { PopupButton } from "react-calendly";
import { CALENDLY_URL, isCalendlyConfigured } from "../../lib/config/calendly";

export interface CalendlyPopupButtonProps {
  children?: React.ReactNode;
  className?: string;
}

export default function CalendlyPopupButton({
  children = "Schedule Meeting",
  className = "",
}: CalendlyPopupButtonProps) {
  const label = typeof children === "string" ? children : "Schedule Meeting";

  // Fallback when URL is missing
  const handleFallback = useCallback(() => {
    window.location.href = "/contact";
  }, []);

  if (!isCalendlyConfigured()) {
    return (
      <button type="button" onClick={handleFallback} className={className}>
        {children}
      </button>
    );
  }

  return (
    <PopupButton
      url={CALENDLY_URL}
      rootElement={
        typeof document !== "undefined"
          ? document.body
          : (undefined as unknown as HTMLElement)
      }
      text={label}
      className={className}
    />
  );
}
