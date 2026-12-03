'use strict';

function write(level, message, details) {
  const line = '[' + new Date().toISOString() + '] [' + level + '] ' + message;
  const output = level === 'ERROR' ? console.error : level === 'WARN' ? console.warn : console.log;
  if (details === undefined) output(line);
  else output(line, details);
}

module.exports = {
  info: (message, details) => write('INFO', message, details),
  warn: (message, details) => write('WARN', message, details),
  error: (message, details) => write('ERROR', message, details),
};
