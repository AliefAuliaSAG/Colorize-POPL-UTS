export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
type LogData = Record<string, unknown>;
function writeLog(level: LogLevel, message: string, data?: LogData) {
  if (level === 'DEBUG' && process.env.NODE_ENV === 'production') return;
  const entry = { timestamp: new Date().toISOString(), application: 'Colorize', level, message, data };
  switch (level) {
    case 'DEBUG': console.debug(entry); break;
    case 'INFO': console.info(entry); break;
    case 'WARN': console.warn(entry); break;
    case 'ERROR': console.error(entry); break;
  }
}
export const logger = {
  debug: (message: string, data?: LogData) => writeLog('DEBUG', message, data),
  info: (message: string, data?: LogData) => writeLog('INFO', message, data),
  warn: (message: string, data?: LogData) => writeLog('WARN', message, data),
  error: (message: string, data?: LogData) => writeLog('ERROR', message, data),
};
