import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "恋爱法庭",
  description: "专管情侣之间那些说大不大、说小又很气的小事",
};

type RootLayoutProps = {
  children: React.ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

