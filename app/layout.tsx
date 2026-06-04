import type React from "react";
import "@/app/globals.css";

import { ReduxProvider } from "@/providers/ReduxProvider";
import { ThemeProvider } from "@/components/theme-provider";
import FloatingHeader from "@/components/FloatingHearder";
import AnimationProvider from "@/components/providers/AnimationProvider";
import BackgroundCanvas from "./three/BackgroundCanvas";
import { Footer } from "@/components/footer";


export const metadata = {
  title: "Finsocial Digital Systems",
  keywords: "AI, HindAI, Financial Management, Artificial Intelligence, FinTech",
  description: "Revolutionizing financial management with AI-powered insights",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo.png", type: "image/png" },
    ],
    apple: { url: "/logo.png", type: "image/png" },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" style={{ colorScheme: "dark" }}>
      <body className='bg-background text-foreground'>
        <ReduxProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            storageKey="theme"
          >
            <AnimationProvider>
              {/*
                ┌─────────────────────────────────────────────────┐
                │  Single persistent WebGPU canvas — mounts once, │
                │  never unmounts, hides itself on non-particle    │
                │  routes (careers, contact, products, etc.)       │
                └─────────────────────────────────────────────────┘
              */}
              <BackgroundCanvas />

              <FloatingHeader />
              {children}
               <Footer />
            </AnimationProvider>
          </ThemeProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}