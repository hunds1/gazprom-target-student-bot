/**
 * Seed-скрипт Supabase.
 * Заливает текущие src/data/branches.json, faq.json, documents.json
 * в таблицы public.branches, public.faq, public.documents.
 *
 * Запуск: npm run seed
 *
 * Требуемые переменные окружения (в .env, БЕЗ префикса VITE_):
 *   SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Необязательно:
 *   ADMIN_VK_IDS=123456,789012 — добавить админов в public.admins
 */

import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    'Не заданы SUPABASE_URL и/или SUPABASE_SERVICE_ROLE_KEY.\n' +
      'Добавьте их в .env (без префикса VITE_!) и повторите запуск.'
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const readJson = async (relativePath) => {
  const raw = await readFile(path.join(projectRoot, relativePath), 'utf8');
  return JSON.parse(raw);
};

const mapBranch = (branch) => ({
  id: branch.id,
  name: branch.name,
  region: branch.region,
  address: branch.address,
  phone: branch.phone,
  email: branch.email,
  hr_contact: branch.hrContact,
  description: branch.description,
  specializations: branch.specializations ?? [],
  population: branch.population,
  climate: branch.climate,
  transport: branch.transport,
  transport_cost: branch.transportCost,
  dormitory: branch.dormitory,
  dormitory_cost: branch.dormitoryCost,
  canteen: branch.canteen,
  salary_without_qualification: branch.salaryWithoutQualification,
  salary_with_qualification: branch.salaryWithQualification,
  coordinates: branch.coordinates,
});

const mapFaq = (item, index) => ({
  id: item.id,
  question: item.question,
  answer: item.answer,
  keywords: item.keywords ?? [],
  sort_order: index,
});

const mapDocument = (item, index) => ({
  id: item.id,
  title: item.title,
  items: item.items ?? [],
  forms: item.forms ?? [],
  sort_order: index,
});

const upsertOrThrow = async (table, rows) => {
  if (rows.length === 0) {
    console.log(`  ${table}: нет данных, пропуск`);
    return;
  }

  const { error } = await supabase.from(table).upsert(rows, { onConflict: 'id' });
  if (error) {
    throw new Error(`${table}: ${error.message}`);
  }

  console.log(`  ${table}: загружено ${rows.length} записей`);
};

const seedAdmins = async () => {
  const ids = (process.env.ADMIN_VK_IDS || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
    .map(Number)
    .filter((value) => Number.isFinite(value));

  if (ids.length === 0) {
    return;
  }

  const rows = ids.map((vkUserId) => ({ vk_user_id: vkUserId }));
  const { error } = await supabase.from('admins').upsert(rows, { onConflict: 'vk_user_id' });
  if (error) {
    throw new Error(`admins: ${error.message}`);
  }

  console.log(`  admins: загружено ${rows.length} записей`);
};

const resetSequences = async () => {
  const { error } = await supabase.rpc('reset_identity_sequences');
  if (error) {
    console.warn(
      `Не удалось выровнять sequence: ${error.message}. ` +
        'Выполните SQL-функцию reset_identity_sequences вручную.'
    );
    return;
  }

  console.log('  sequences: выровнены');
};

const main = async () => {
  console.log('Чтение JSON-файлов...');
  const [branches, faq, documents] = await Promise.all([
    readJson('src/data/branches.json'),
    readJson('src/data/faq.json'),
    readJson('src/data/documents.json'),
  ]);

  console.log('Загрузка в Supabase...');
  await upsertOrThrow('branches', branches.map(mapBranch));
  await upsertOrThrow('faq', faq.map(mapFaq));
  await upsertOrThrow('documents', documents.map(mapDocument));
  await seedAdmins();
  await resetSequences();

  console.log('\nГотово.');
};

main().catch((error) => {
  console.error('\nОшибка seed-скрипта:', error.message);
  process.exit(1);
});
