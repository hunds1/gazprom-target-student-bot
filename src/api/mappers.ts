/**
 * Мапперы между строками БД (snake_case) и типами приложения (camelCase).
 * Нужны, чтобы постепенно переводить бота с локальных JSON на Supabase,
 * не меняя типы компонентов.
 */
import type { Branch, Document, FaqItem } from '../types';
import type { BranchRow, DocumentRow, FaqRow } from './types';

export function rowToBranch(row: BranchRow): Branch {
  return {
    id: row.id,
    name: row.name,
    region: row.region,
    address: row.address,
    phone: row.phone,
    email: row.email,
    hrContact: row.hr_contact,
    description: row.description ?? '',
    specializations: row.specializations ?? [],
    needsVerification: !row.phone && !row.email && !row.hr_contact,
    population: row.population,
    climate: row.climate,
    transport: row.transport,
    transportCost: row.transport_cost,
    dormitory: row.dormitory,
    dormitoryCost: row.dormitory_cost,
    canteen: row.canteen,
    salaryWithoutQualification: row.salary_without_qualification,
    salaryWithQualification: row.salary_with_qualification,
    coordinates: row.coordinates,
  };
}

export function rowToFaq(row: FaqRow): FaqItem {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    keywords: row.keywords ?? [],
  };
}

export function rowToDocument(row: DocumentRow): Document {
  return {
    id: row.id,
    title: row.title,
    items: row.items ?? [],
    forms: (row.forms ?? []).map((form) => ({ name: form.name, url: form.url })),
  };
}
