"use client";

import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/contexts/AuthContext";
import { NowProvider } from "@/contexts/NowContext";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <AuthProvider>
        <NowProvider tickMs={10_000}>
          {children}
          <Toaster position="top-center" richColors />
        </NowProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
