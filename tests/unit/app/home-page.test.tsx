import React from 'react';
import { render, screen } from '@testing-library/react';

import HomePage from '@/app/page';

describe('HomePage', () => {
  it('displays the implementation phases', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { level: 1, name: /네오펙트 경쟁제품 분석/ })).toBeInTheDocument();
    expect(screen.getByText('Phase 0: 리서치 완료')).toBeInTheDocument();
    expect(screen.getByText('Phase 3: 초기 구현 준비 중')).toBeInTheDocument();
  });
});
