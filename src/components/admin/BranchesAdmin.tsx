import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Div,
  FormItem,
  Input,
  Textarea,
  Button,
  Spinner,
  SimpleCell,
  Placeholder,
  Group,
  Header,
  FormStatus,
} from '@vkontakte/vkui';
import { branchesApi } from '../../api';
import type { BranchInput, BranchRow } from '../../api/types';

interface FieldConfig {
  key: keyof BranchInput;
  label: string;
  multiline?: boolean;
  numeric?: boolean;
}

const FIELDS: FieldConfig[] = [
  { key: 'name', label: 'Название' },
  { key: 'region', label: 'Регион' },
  { key: 'address', label: 'Адрес', multiline: true },
  { key: 'phone', label: 'Телефон' },
  { key: 'email', label: 'Email' },
  { key: 'hr_contact', label: 'Контакт HR' },
  { key: 'description', label: 'Описание', multiline: true },
  { key: 'population', label: 'Численность населения', numeric: true },
  { key: 'climate', label: 'Климатические условия' },
  { key: 'transport', label: 'Транспортная схема', multiline: true },
  { key: 'transport_cost', label: 'Стоимость проезда' },
  { key: 'dormitory', label: 'Условия проживания', multiline: true },
  { key: 'dormitory_cost', label: 'Стоимость общежития' },
  { key: 'canteen', label: 'Питание', multiline: true },
  { key: 'salary_without_qualification', label: 'ЗП без квалификации' },
  { key: 'salary_with_qualification', label: 'ЗП с квалификацией' },
  { key: 'coordinates', label: 'Координаты' },
];

type FormValues = Record<string, string>;

const emptyValues: FormValues = FIELDS.reduce((acc, f) => ({ ...acc, [f.key]: '' }), {
  specializations: '',
} as FormValues);

const emptyToNull = (value: string): string | null => (value.trim() ? value.trim() : null);

const toFormValues = (row: BranchRow): FormValues => {
  const values: FormValues = { specializations: (row.specializations ?? []).join(', ') };
  FIELDS.forEach((f) => {
    const raw = row[f.key as keyof BranchRow];
    values[f.key] = raw === null || raw === undefined ? '' : String(raw);
  });
  return values;
};

const toPayload = (values: FormValues): BranchInput => ({
  name: values.name.trim(),
  region: values.region.trim(),
  address: values.address.trim(),
  phone: emptyToNull(values.phone),
  email: emptyToNull(values.email),
  hr_contact: emptyToNull(values.hr_contact),
  description: emptyToNull(values.description),
  specializations: values.specializations
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  population: values.population ? Number(values.population) : null,
  climate: emptyToNull(values.climate),
  transport: emptyToNull(values.transport),
  transport_cost: emptyToNull(values.transport_cost),
  dormitory: emptyToNull(values.dormitory),
  dormitory_cost: emptyToNull(values.dormitory_cost),
  canteen: emptyToNull(values.canteen),
  salary_without_qualification: emptyToNull(values.salary_without_qualification),
  salary_with_qualification: emptyToNull(values.salary_with_qualification),
  coordinates: emptyToNull(values.coordinates),
});

/** Раздел админки: управление филиалами. */
export const BranchesAdmin = () => {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [values, setValues] = useState<FormValues>(emptyValues);

  const { data, isLoading, error } = useQuery({
    queryKey: ['branches'],
    queryFn: branchesApi.fetchBranches,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = toPayload(values);
      if (editingId === 'new') return branchesApi.createBranch(payload);
      return branchesApi.updateBranch(editingId as number, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches'] });
      setEditingId(null);
      setValues(emptyValues);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => branchesApi.deleteBranch(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['branches'] }),
  });

  const startCreate = () => {
    setValues(emptyValues);
    setEditingId('new');
  };

  const startEdit = (row: BranchRow) => {
    setValues(toFormValues(row));
    setEditingId(row.id);
  };

  const setField = (key: string, value: string) => setValues((prev) => ({ ...prev, [key]: value }));

  if (isLoading) {
    return (
      <Div>
        <Spinner size="l" />
      </Div>
    );
  }

  if (error) {
    return <FormStatus mode="error">Ошибка загрузки филиалов: {(error as Error).message}</FormStatus>;
  }

  if (editingId !== null) {
    return (
      <Div>
        <Header>{editingId === 'new' ? 'Новый филиал' : 'Редактирование филиала'}</Header>
        {FIELDS.map((field) =>
          field.multiline ? (
            <FormItem key={field.key} top={field.label}>
              <Textarea
                value={values[field.key] ?? ''}
                onChange={(e) => setField(field.key, e.target.value)}
                rows={3}
              />
            </FormItem>
          ) : (
            <FormItem key={field.key} top={field.label}>
              <Input
                type={field.numeric ? 'number' : 'text'}
                value={values[field.key] ?? ''}
                onChange={(e) => setField(field.key, e.target.value)}
              />
            </FormItem>
          )
        )}
        <FormItem top="Специализации (через запятую)">
          <Input
            value={values.specializations ?? ''}
            onChange={(e) => setField('specializations', e.target.value)}
          />
        </FormItem>
        {saveMutation.error && (
          <FormStatus mode="error">{(saveMutation.error as Error).message}</FormStatus>
        )}
        <Div className="admin-actions">
          <Button
            size="l"
            loading={saveMutation.isPending}
            disabled={!values.name.trim() || !values.region.trim() || !values.address.trim()}
            onClick={() => saveMutation.mutate()}
          >
            Сохранить
          </Button>
          <Button size="l" mode="secondary" onClick={() => setEditingId(null)}>
            Отмена
          </Button>
        </Div>
      </Div>
    );
  }

  return (
    <Group header={<Header>Филиалы ({(data ?? []).length})</Header>}>
      <Div>
        <Button size="l" stretched onClick={startCreate}>
          + Добавить филиал
        </Button>
      </Div>
      {(data ?? []).length === 0 ? (
        <Placeholder>Пока нет филиалов</Placeholder>
      ) : (
        (data ?? []).map((item) => (
          <SimpleCell
            key={item.id}
            subtitle={`${item.region} · ${item.phone ?? 'контакты не заполнены'}`}
            onClick={() => startEdit(item)}
            after={
              <Button
                mode="tertiary"
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm(`Удалить филиал «${item.name}»?`)) deleteMutation.mutate(item.id);
                }}
              >
                Удалить
              </Button>
            }
          >
            {item.name}
          </SimpleCell>
        ))
      )}
    </Group>
  );
};
