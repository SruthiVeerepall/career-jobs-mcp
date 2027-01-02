import { logger } from './logger.js';

export interface RetryOptions {
  maxRetries?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  context?: string;
}

const DEFAULTS: Required<Omit<RetryOptions, 'context'>> = {
  maxRetries: Number(process.env.MAX_RETRIES ?? 3),
  initialDelayMs: 1000,
  maxDelayMs: 30_000,
};

function responseStatus(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const response = (err as { response?: { status?: unknown } }).response;
  return typeof response?.status === 'number' ? response.status : undefined;
}

function retryable(err: unknown): boolean {
  const status = responseStatus(err);
  if (status === undefined) return true;
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

function retryDelay(err: unknown, fallbackMs: number): number {
  if (!err || typeof err !== 'object') return fallbackMs;
  const headers = (err as { response?: { headers?: Record<string, unknown> } }).response?.headers;
  const seconds = Number(headers?.['retry-after']);
  return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : fallbackMs;
}

export async function withRetry<T>(fn: () => Promise<T>, opts: RetryOptions = {}): Promise<T> {
  const settings = { ...DEFAULTS, ...opts };
  let lastError: unknown;
  for (let attempt = 0; attempt <= settings.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt === settings.maxRetries || !retryable(err)) break;
      const delay = Math.min(retryDelay(err, settings.initialDelayMs * 2 ** attempt), settings.maxDelayMs);
      logger.warn(
        `Retry ${attempt + 1}/${settings.maxRetries}${opts.context ? ` for ${opts.context}` : ''} after ${delay}ms`,
        err instanceof Error ? err.message : err,
      );
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

export function withTimeout<T>(promise: Promise<T>, ms: number, label = 'operation'): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout: ${label} exceeded ${ms}ms`)), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}
