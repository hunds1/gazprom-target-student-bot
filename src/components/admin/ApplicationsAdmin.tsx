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
  ModalRoot,
  ModalPage,
  ModalPageHeader,
  PanelHeaderClose,
} from '@vkontakte/vkui';
import { applicationsApi } from '../../api';
import type { ApplicationRow, ApplicationStatus } from '../../api/types';
import { formatDateRu, formatDateTimeRu, exportApplicationsXlsx } from '../../utils';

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

/** Поля карточки заявки в человекочитаемом виде. */
const detailRows = (r: ApplicationRow): { label: string; value: string }[] => [
  { label: 'Статус', value: STATUS_LABELS[r.status] ?? r.status },
  { label: 'ФИО', value: r.full_name },
  { label: 'Совершеннолетний', value: yesNo(r.is_adult) },
  { label: 'Вуз/колледж', value: r.university ?? '—' },
  { label: 'Уровень', value: r.education_level ?? '—' },
  { label: 'Курс', value: r.course },
  { label: 'Форма обучения', value: r.study_form ?? '—' },
  { label: 'Направление', value: r.direction },
  { label: 'Вид практики', value: r.practice_type ?? '—' },
  { label: 'Рабочая профессия', value: r.has_profession ? r.profession ?? '—' : 'Нет' },
  {
    label: 'Период практики',
    value: `${formatDateRu(r.start_date)} — ${formatDateRu(r.end_date)}`,
  },
  { label: 'Регион', value: r.region ?? '—' },
  { label: 'Трассовый посёлок', value: yesNo(r.ready_for_remote_village) },
  { label: 'Общежитие', value: r.dormitory ?? '—' },
  {
    label: 'Бюджет на проезд',
    value: r.travel_budget
      ? `${r.travel_budget}${r.travel_budget_custom ? ` (${r.travel_budget_custom})` : ''}`
      : '—',
  },
  { label: 'Филиал (ID)', value: r.branch_id != null ? String(r.branch_id) : '—' },
  { label: 'Телефон', value: r.phone ?? '—' },
  { label: 'Email', value: r.email ?? '—' },
  { label: 'VK ID', value: r.vk_user_id != null ? String(r.vk_user_id) : '—' },
  { label: 'Создана', value: formatDateTimeRu(r.created_at) },
];

/** Раздел админки: заявки на практику. */
export const ApplicationsAdmin = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ApplicationRow | null>(null);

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

  const handleStatus = (row: ApplicationRow, status: ApplicationStatus) => {
    statusMutation.mutate({ id: row.id, status });
    setSelected(null);
  };

  const handleDelete = (row: ApplicationRow) => {
    if (window.confirm('Удалить заявку?')) {
      deleteMutation.mutate(row.id);
      setSelected(null);
    }
  };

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
        <Button mode="secondary" onClick={() => exportApplicationsXlsx(filtered)}>
          Экспорт Excel
        </Button>
      </Div>
      {filtered.length === 0 ? (
        <Placeholder>Заявок не найдено</Placeholder>
      ) : (
        filtered.map((row) => (
          <SimpleCell
            key={row.id}
            multiline
            onClick={() => setSelected(row)}
            subtitle={`${row.application_number} · ${row.direction} · ${formatDateRu(row.start_date)} — ${formatDateRu(row.end_date)}`}
            after={
              <div className="admin-app-cell" onClick={(e) => e.stopPropagation()}>
                <Select
                  value={row.status}
                  options={STATUS_OPTIONS}
                  onChange={(e) =>
                    statusMutation.mutate({ id: row.id, status: e.target.value as ApplicationStatus })
                  }
                />
                <Button mode="tertiary" onClick={() => handleDelete(row)}>
                  Удалить
                </Button>
              </div>
            }
          >
            {row.full_name} · {row.course}
          </SimpleCell>
        ))
      )}

      {selected && (
        <ModalRoot activeModal="application" onClose={() => setSelected(null)}>
          <ModalPage
            id="application"
            dynamicContentHeight
            header={
              <ModalPageHeader before={<PanelHeaderClose onClick={() => setSelected(null)} />}>
                Заявка {selected.application_number}
              </ModalPageHeader>
            }
          >
            <Div className="admin-detail">
              {detailRows(selected).map(({ label, value }) => (
                <div className="admin-detail-row" key={label}>
                  <span className="admin-detail-label">{label}</span>
                  <span className="admin-detail-value">{value}</span>
                </div>
              ))}
            </Div>
            <Div className="admin-detail-actions">
              <Button size="m" mode="secondary" onClick={() => handleStatus(selected, 'in_progress')}>
                В обработку
              </Button>
              <Button size="m" onClick={() => handleStatus(selected, 'approved')}>
                Одобрить
              </Button>
              <Button size="m" mode="secondary" onClick={() => handleStatus(selected, 'rejected')}>
                Отклонить
              </Button>
              <Button
                size="m"
                mode="secondary"
                appearance="negative"
                onClick={() => handleDelete(selected)}
              >
                Удалить
              </Button>
            </Div>
          </ModalPage>
        </ModalRoot>
      )}
    </Group>
  );
};
