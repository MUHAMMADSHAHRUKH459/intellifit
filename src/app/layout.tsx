import type { Metadata, Viewport } from "next";
import { BRAND } from "@/lib/brand";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${BRAND.name} | ${BRAND.product}`, template: `%s | ${BRAND.name}` },
  description: `${BRAND.tagline} ${BRAND.byline}.`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

// Dark (the logo's navy + lime) is the default; applies the saved theme before first paint
const themeScript = `try{var t=localStorage.getItem('theme');if(t!=='light'){document.documentElement.classList.add('dark')}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
