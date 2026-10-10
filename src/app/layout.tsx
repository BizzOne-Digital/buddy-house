import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Buddy House Chinese Restaurant | Order Online",
  description:
    "Order pickup from Buddy House Chinese Restaurant — fresh menu, easy checkout.",
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png", sizes: "48x48" },
      { url: "/logo.jpg", type: "image/jpeg", sizes: "any" },
    ],
    apple: [{ url: "/logo.jpg", type: "image/jpeg" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} h-full overflow-x-hidden`}>
      <body className="min-h-full w-full overflow-x-hidden antialiased">
        {children}
      </body>
    </html>
  );
}
