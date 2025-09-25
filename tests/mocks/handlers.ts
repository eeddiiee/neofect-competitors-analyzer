import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/__mock__/health', () => HttpResponse.json({ status: 'ok' })),
];
