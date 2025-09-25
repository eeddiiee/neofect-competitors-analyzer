import React, { type ReactNode } from 'react';

import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Neofect Competitor Intelligence',
  description: '네오펙트 경쟁 제품 데이터를 업로드하고 분석하는 내부 도구입니다.',
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
