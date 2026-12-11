import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Div,
  Button,
  Spinner,
  Group,
  Header,
  FormStatus,
  Placeholder,
  Select,
  Input,
  SimpleCell,
} from '@vkontakte/vkui';
import { applicationsApi } from '../../api';
import type { ApplicationRow, ApplicationStatus } from '../../api/types';

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  new: 'Новая',
  in_progress: 'В обработке',
  approved: 'Подтверждена',
  rejected: 'Отклонена',
};

const STATUS_OPTIONS = (Object.keys(STATUS_LABELS) as ApplicationStatus[]).map((value) => ({
  value,
  label: STATUS_LABELS[value],
}));

const yesNo = (value: boolean) => (value ? 'Да' : 'Нет');

const toCsv = (rows: ApplicationRow[]): string => {
  const header = [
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
    'Филиал',
    'Телефон',
    'Email',
    'VK ID',
    'Статус',
    'Создана',
  ];
  const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const lines = rows.map((r) =>
    [
      r.application_number,
      r.full_name,
      yesNo(r.is_adult),
      r.university,
      r.education_level,
      r.course,
      r.study_form,
      r.direction,
      r.practice_type,
      r.has_profession ? r.profession : '—',
      r.start_date,
      r.end_date,
      r.region,
      yesNo(r.ready_for_remote_village),
      r.dormitory,
      r.travel_budget,
      r.branch_id,
      r.phone,
      r.email,
      r.vk_user_id,
      STATUS_LABELS[r.status] ?? r.status,
      r.created_at,
    ]
      .map(escape)
      .join(';')
  );
  return [header.join(';'), ...lines].join('\n');
};

const downloadCsv = (rows: ApplicationRow[]) => {
  const blob = new Blob(['\uFEFF' + toCsv(rows)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `applications-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

/** Раздел админки: заявки на практику. */
export const ApplicationsAdmin = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['applications'],
    queryFn: applicationsApi.fetchApplications,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: ApplicationStatus }) =>
      applicationsApi.updateApplicationStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['applications'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => applicationsApi.deleteApplication(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['applications'] }),
  });

  const filtered = useMemo(() => {
    const rows = data ?? [];
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      const statusOk = statusFilter === 'all' || row.status === statusFilter;
      const searchOk =
        !query ||
        row.full_name.toLowerCase().includes(query) ||
        row.application_number.toLowerCase().includes(query) ||
        row.direction.toLowerCase().includes(query);
      return statusOk && searchOk;
    });
  }, [data, statusFilter, search]);

  if (isLoading) {
    return (
      <Div>
        <Spinner size="l" />
      </Div>
    );
  }

  if (error) {
    return <FormStatus mode="error">Ошибка загрузки заявок: {(error as Error).message}</FormStatus>;
  }

  return (
    <Group header={<Header>Заявки на практику ({(data ?? []).length})</Header>}>
      <Div className="admin-filters">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по ФИО, номеру, направлению"
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | 'all')}
          options={[{ value: 'all', label: 'Все статусы' }, ...STATUS_OPTIONS]}
        />
        <Button mode="secondary" onClick={() => downloadCsv(filtered)}>
          Экспорт CSV
        </Button>
      </Div>
      {filtered.length === 0 ? (
        <Placeholder>Заявок не найдено</Placeholder>
      ) : (
        filtered.map((row) => (
          <SimpleCell
            key={row.id}
            multiline
            subtitle={`${row.application_number} · ${row.direction} · ${row.start_date ?? '—'} — ${row.end_date ?? '—'}`}
            after={
              <div className="admin-app-cell">
                <Select
                  value={row.status}
                  options={STATUS_OPTIONS}
                  onChange={(e) =>
                    statusMutation.mutate({ id: row.id, status: e.target.value as ApplicationStatus })
                  }
                />
                <Button
                  mode="tertiary"
                  onClick={() => {
                    if (window.confirm('Удалить заявку?')) deleteMutation.mutate(row.id);
                  }}
                >
                  Удалить
                </Button>
              </div>
            }
          >
            {row.full_name} · {row.course}
          </SimpleCell>
        ))
      )}
    </Group>
  );
};
