import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { brand } from "@/lib/brand";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${brand.name} — pequeños pasos, a tu manera`,
    template: `%s | ${brand.name}`,
  },
  description: brand.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
