import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "Hedger, cover for the things insurance leaves out",
  description: "Contracts that pay UK businesses when the weather, the pound, interest rates or a new law goes against them.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <StoreProvider>
          <Nav />
          <main className="flex-1">{children}</main>
          <footer className="wrap w-full py-8 text-sm text-fg2">
            <p className="max-w-[44rem]">
              Hedger is a prototype. The prices, venues and notes are made up and no money moves. This is not financial
              advice, and Hedger is not authorised by the FCA.
            </p>
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
