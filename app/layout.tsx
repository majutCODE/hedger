import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import Nav from "@/components/Nav";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "Hedger, outcome hedging for UK small businesses",
  description: "Buy contracts that pay out when weather, rates, the pound or policy go against your business.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <StoreProvider>
          <Nav />
          <main className="mx-auto max-w-6xl px-6 py-12">{children}</main>
          <footer className="mx-auto max-w-6xl border-t border-line px-6 py-8 text-xs text-fg3">
            Concept prototype. Prices, venues and positions are illustrative and no orders are
            placed. Not financial advice. Hedger is not authorised by the FCA.
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
