import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lưu bút cho Quang Trình",
  description:
    "Cuốn lưu bút số cuối cấp — viết vài dòng, gửi kèm ảnh nếu muốn, trước ngày chia tay.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const themeInitScript = `(function(){try{var k="memory-vault-theme";var t=localStorage.getItem(k);var d=document.documentElement;d.classList.remove("dark","theme-daybook","theme-night-vault");if(t==="daybook"){d.classList.add("theme-daybook");}else if(t==="night-vault"){d.classList.add("dark","theme-night-vault");}else{d.classList.add("theme-daybook");}}catch(e){document.documentElement.classList.add("theme-daybook");}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-hidden">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
