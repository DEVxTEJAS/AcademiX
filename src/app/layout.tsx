import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AnalyticsInit } from "@/components/analytics-init";
import { PwaRegister } from "@/components/pwa-register";

export const metadata: Metadata = {
  title: "AcademiX — SRM academic OS",
  description: "Attendance intelligence, marks, timetable, GPA tools for SRMIST",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AnalyticsInit />
          <PwaRegister />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
