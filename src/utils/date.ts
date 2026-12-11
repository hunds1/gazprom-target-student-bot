/**
 * Утилиты работы с датами в формате день-месяц-год (ДД.ММ.ГГГГ).
 * Единая точка форматирования/парсинга, чтобы интерфейс не зависел
 * от локали ОС/WebView (нативный input type="date" её учитывает).
 */

/** ISO-дата или ISO-datetime → «ДД.ММ.ГГГГ». Пусто → «—». */
export function formatDateRu(value?: string | null): string {
  if (!value) return '—';
  const iso = value.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return value;
  return `${match[3]}.${match[2]}.${match[1]}`;
}

/** ISO-datetime → «ДД.ММ.ГГГГ ЧЧ:ММ». Пусто → «—». */
export function formatDateTimeRu(value?: string | null): string {
  if (!value) return '—';
  const date = formatDateRu(value);
  const time = /T(\d{2}):(\d{2})/.exec(value);
  return time ? `${date} ${time[1]}:${time[2]}` : date;
}

/** ISO-дата (ГГГГ-ММ-ДД) → значение для текстового поля (ДД.ММ.ГГГГ). */
export function isoToDisplayDate(iso?: string | null): string {
  if (!iso) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return '';
  return `${match[3]}.${match[2]}.${match[1]}`;
}

/** Значение текстового поля (ДД.ММ.ГГГГ) → ISO-дата (ГГГГ-ММ-ДД) или пусто. */
export function displayDateToIso(display: string): string {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(display.trim());
  if (!match) return '';
  return `${match[3]}-${match[2]}-${match[1]}`;
}

/**
 * Маска ввода даты: оставляет только цифры и расставляет точки.
 * Максимум 8 цифр → «ДД.ММ.ГГГГ».
 */
export function maskDateInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  const parts: string[] = [];
  if (digits.length > 0) parts.push(digits.slice(0, 2));
  if (digits.length > 2) parts.push(digits.slice(2, 4));
  if (digits.length > 4) parts.push(digits.slice(4, 8));
  return parts.join('.');
}
