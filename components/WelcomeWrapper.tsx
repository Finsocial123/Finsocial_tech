"use client";
import { useEffect, useState } from "react";
import Welcome from "./Welcome";

export default function WelcomeWrapper() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return null;   // disable SSR

  return <Welcome />;
}
