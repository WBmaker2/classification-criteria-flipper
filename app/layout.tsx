import type { Metadata } from "next";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/learning.css";
import "./styles/responsive.css";

export const metadata: Metadata = {
  title: "분류 기준 뒤집개",
  description: "같은 단추를 서로 다른 기준으로 나누고 결과를 비교하는 초등 수학 활동",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
