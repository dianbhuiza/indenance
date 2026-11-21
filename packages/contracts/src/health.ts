import type { IsoDate } from './common';

export interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: IsoDate;
}
