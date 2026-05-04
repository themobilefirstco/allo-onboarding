import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Allo Onboarding",
  description: "Build a customer's call flow side-by-side, in plain English.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-body">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              fontFamily: "var(--font-body)",
              border: "1px solid var(--color-border-brand)",
              borderRadius: "12px",
              boxShadow: "var(--shadow-medium)",
            },
          }}
        />
      </body>
    </html>
  );
}
