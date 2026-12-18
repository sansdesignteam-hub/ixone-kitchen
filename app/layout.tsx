import type { Metadata, Viewport } from "next";
import { Orbitron, Geist } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-display", display: "swap" });
const geist = Geist({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-body", display: "swap" });

export const metadata: Metadata = {
  title: "IXONE Kitchenware | Beautifully designed cookware",
  description: "Beautifully designed cookware and essentials for every kitchen. Natural materials, food grade stainless, made for modern living.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "IXONE Kitchenware",
    description: "Beautifully designed cookware and essentials for every kitchen.",
    images: ["/og.jpg"],
  },
};

export const viewport: Viewport = { themeColor: "#050505" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${orbitron.variable} ${geist.variable}`}>
      <head>
        {/* Marks JS as available so intro states can be set before first paint; removed again if motion never starts. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');try{if(sessionStorage.getItem('ixone-intro'))document.documentElement.classList.add('intro-seen')}catch(e){};setTimeout(function(){document.documentElement.classList.add('motion-failsafe')},3500);",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
