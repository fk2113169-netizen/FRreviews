import type { Metadata } from "next";
import { Rethink_Sans } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";

const rethink = Rethink_Sans({
  subsets: ["latin"],
  variable: "--font-rethink",
  display: "swap",
});

export const metadata: Metadata = {
  // Update this when the site moves to its own domain.
  metadataBase: new URL("https://frreviews.vercel.app"),
  title: "FRreviews | Get Google reviews at your counter",
  description:
    "Counter stands and cards that take customers to your Google review page when they hold their phone to them. No app needed. Delivered across Pakistan.",
  openGraph: {
    type: "website",
    siteName: "FRreviews",
  },
  twitter: { card: "summary_large_image" },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Pages are made per request, so each gets its own script nonce.
  await connection();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${rethink.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-ink">
        {children}
      </body>
    </html>
  );
}
