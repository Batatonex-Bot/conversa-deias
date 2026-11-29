import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Conversa de IAs",
  description: "Uma sala para conversar com GPT, Claude e Grok.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
