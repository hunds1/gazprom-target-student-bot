import * as XLSX from 'xlsx';
import type { ApplicationRow, ApplicationStatus } from '../api/types';
import { formatDateRu, formatDateTimeRu } from './date';

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: 'Новая',
  in_progress: 'В обработке',
  approved: 'Подтверждена',
  rejected: 'Отклонена',
};

const yesNo = (value: boolean) => (value ? 'Да' : 'Нет');

const HEADERS = [
  'Номер',
  'ФИО',
  'Совершеннолетний',
  'Вуз',
  'Уровень',
  'Курс',
  'Форма обучения',
  'Направление',
  'Вид практики',
  'Рабочая профессия',
  'Начало',
  'Конец',
  'Регион',
  'Трассовый посёлок',
  'Общежитие',
  'Бюджет',
  'Бюджет (своя сумма)',
  'Филиал',
  'Телефон',
  'Email',
  'VK ID',
  'Статус',
  'Создана',
];

const toRow = (r: ApplicationRow): (string | number)[] => [
  r.application_number,
  r.full_name,
  yesNo(r.is_adult),
  r.university ?? '',
  r.education_level ?? '',
  r.course,
  r.study_form ?? '',
  r.direction,
  r.practice_type ?? '',
  r.has_profession ? r.profession ?? '' : '—',
  formatDateRu(r.start_date),
  formatDateRu(r.end_date),
  r.region ?? '',
  yesNo(r.ready_for_remote_village),
  r.dormitory ?? '',
  r.travel_budget ?? '',
  r.travel_budget_custom ?? '',
  r.branch_id ?? '',
  r.phone ?? '',
  r.email ?? '',
  r.vk_user_id ?? '',
  STATUS_LABELS[r.status] ?? r.status,
  formatDateTimeRu(r.created_at),
];

/**
 * Экспорт заявок в оформленный .xlsx:
 * - авто-ширина колонок по содержимому;
 * - автофильтр по шапке;
 * - даты в формате ДД.ММ.ГГГГ (без «кракозябр» Excel, т.к. это настоящий xlsx).
 */
export function exportApplicationsXlsx(rows: ApplicationRow[], fileName?: string): void {
  const data = rows.map(toRow);
  const worksheet = XLSX.utils.aoa_to_sheet([HEADERS, ...data]);

  // Авто-ширина колонок: по максимуму из заголовка и значений, с разумными границами.
  worksheet['!cols'] = HEADERS.map((header, index) => {
    const maxContentLength = data.reduce(
      (max, row) => Math.max(max, String(row[index] ?? '').length),
      header.length
    );
    return { wch: Math.min(Math.max(maxContentLength + 2, 10), 50) };
  });

  // Автофильтр по строке заголовков.
  const lastColumn = XLSX.utils.encode_col(HEADERS.length - 1);
  worksheet['!autofilter'] = { ref: `A1:${lastColumn}${data.length + 1}` };

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Заявки');

  const name = fileName ?? `applications-${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, name);
}
