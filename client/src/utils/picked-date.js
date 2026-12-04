import dayjs from 'dayjs';

// Dates chosen in the app are India local times. Always format them in
// Asia/Kolkata so a UTC server or headless browser cannot shift the calendar day.

export const PICKED_TIME_ZONE = 'Asia/Kolkata';

// Store the clock time shown in the picker, with its offset, so it is not
// rewritten as a UTC calendar day.
export function toPickedDateTime(value) {
  if (!value) return null;
  const date = dayjs(value);
  if (!date.isValid()) return null;
  return date.format('YYYY-MM-DDTHH:mm:ssZ');
}
const IST_OFFSET = '+05:30';

export function parsePickedDate(value) {
  if (value == null || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;

  if (typeof value === 'string') {
    const trimmed = value.trim();

    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return new Date(`${trimmed}T12:00:00${IST_OFFSET}`);
    }

    if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?(\.\d+)?$/.test(trimmed)) {
      const normalized = trimmed.replace(' ', 'T').replace(/\.\d+$/, '');
      const withSeconds = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(normalized)
        ? `${normalized}:00`
        : normalized;
      return new Date(`${withSeconds}${IST_OFFSET}`);
    }
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function pickedDateParts(value, options = {}) {
  const date = parsePickedDate(value);
  if (!date) return null;

  const formatOptions = {
    timeZone: PICKED_TIME_ZONE,
    year: 'numeric',
    month: options.month || 'short',
    day: options.day || 'numeric',
  };

  if (options.weekday) formatOptions.weekday = options.weekday;

  const parts = {};
  new Intl.DateTimeFormat('en-GB', formatOptions).formatToParts(date).forEach((part) => {
    if (part.type !== 'literal') parts[part.type] = part.value;
  });

  return parts;
}

export function formatPickedDate(value, options = {}) {
  const parts = pickedDateParts(value, options);
  if (!parts) return '';

  if (options.pattern === 'weekday-day-month-year') {
    return `${parts.weekday} ${parts.day} ${parts.month} ${parts.year}`;
  }

  if (options.pattern === 'day-month-comma-year') {
    return `${parts.day} ${parts.month}, ${parts.year}`;
  }

  if (options.pattern === 'dd-MM-yyyy') {
    return `${parts.day}-${parts.month}-${parts.year}`;
  }

  return `${parts.day} ${parts.month} ${parts.year}`;
}

export function formatPickedTime(value, { seconds = false } = {}) {
  const date = parsePickedDate(value);
  if (!date) return '';

  const formatOptions = {
    timeZone: PICKED_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  };

  if (seconds) formatOptions.second = '2-digit';

  const parts = {};
  new Intl.DateTimeFormat('en-GB', formatOptions).formatToParts(date).forEach((part) => {
    if (part.type !== 'literal') parts[part.type] = part.value;
  });

  const hour = parts.hour === '24' ? '00' : parts.hour;
  const clock = `${hour}:${parts.minute}`;
  return seconds ? `${clock}:${parts.second}` : clock;
}
