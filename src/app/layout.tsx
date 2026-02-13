import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/providers/ThemeProvider";

export const metadata: Metadata = {
  title: "Physics Lab - Projectile Motion Simulator",
  description: "Interactive physics simulation demonstrating projectile motion with real-time visualization",
};

const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#0C0A09" />
        <meta name="color-scheme" content="dark light" />
      </head>
      <body className="min-h-screen bg-background font-body antialiased">
        <ThemeProvider defaultTheme="dark">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
};

export default RootLayout;
