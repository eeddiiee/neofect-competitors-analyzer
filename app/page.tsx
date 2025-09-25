import React from 'react';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-6 py-16">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">네오펙트 경쟁제품 분석</h1>
        <p className="text-base text-muted-foreground">
          업로드 파이프라인, 챗봇, 레포트 기능은 아직 준비 중입니다. Phase 3 구현이 진행되면 이 페이지에
          진입점이 노출됩니다.
        </p>
      </section>
      <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold">진행 상태</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Phase 0: 리서치 완료</li>
          <li>Phase 1: 설계/계약 문서 준비</li>
          <li>Phase 2: 작업 분해 완료</li>
          <li>Phase 3: 초기 구현 준비 중</li>
        </ul>
      </section>
    </main>
  );
}
