"use client";

import { ReactNode } from "react";
import useLenisScroll from "../animations/useLenisScroll";

export default function AnimationProvider({
  children,
}: {
  children: ReactNode;
}) {
  useLenisScroll();

  return <>{children}</>;
}