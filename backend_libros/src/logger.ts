export type LogLevel = 'info' | 'warn' | 'error';

export interface LogMeta {
  [key: string]: unknown;
}

function log(level: LogLevel, message: string, meta?: LogMeta): void {
  const payload: LogMeta = {
    level,
    message,
    timestamp: new Date().toISOString(),
  };

  if (meta) {
    Object.assign(payload, meta);
  }

  console.log(JSON.stringify(payload));
}

export function logInfo(message: string, meta?: LogMeta): void {
  log('info', message, meta);
}

export function logWarn(message: string, meta?: LogMeta): void {
  log('warn', message, meta);
}

export function logError(message: string, meta?: LogMeta): void {
  log('error', message, meta);
}
