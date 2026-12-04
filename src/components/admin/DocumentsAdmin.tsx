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
import { documentsApi } from '../../api';
import type { DocumentInput, DocumentRow } from '../../api/types';

interface FormState {
  title: string;
  items: string;
  forms: string;
  sort_order: string;
}

const emptyForm: FormState = { title: '', items: '', forms: '', sort_order: '0' };

/** Раздел админки: управление документами/чек-листами. */
export const DocumentsAdmin = () => {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const { data, isLoading, error } = useQuery({
    queryKey: ['documents'],
    queryFn: documentsApi.fetchDocuments,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload: DocumentInput = {
        title: form.title.trim(),
        items: form.items
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        forms: form.forms
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [name, url] = line.split('|').map((s) => s.trim());
            return { name, url: url || null };
          }),
        sort_order: Number(form.sort_order) || 0,
      };
      if (editingId === 'new') return documentsApi.createDocument(payload);
      return documentsApi.updateDocument(editingId as number, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      setEditingId(null);
      setForm(emptyForm);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => documentsApi.deleteDocument(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['documents'] }),
  });

  const startCreate = () => {
    setForm(emptyForm);
    setEditingId('new');
  };

  const startEdit = (item: DocumentRow) => {
    setForm({
      title: item.title,
      items: (item.items ?? []).join('\n'),
      forms: (item.forms ?? []).map((f) => `${f.name} | ${f.url ?? ''}`).join('\n'),
      sort_order: String(item.sort_order),
    });
    setEditingId(item.id);
  };

  if (isLoading) {
    return (
      <Div>
        <Spinner size="l" />
      </Div>
    );
  }

  if (error) {
    return <FormStatus mode="error">Ошибка загрузки документов: {(error as Error).message}</FormStatus>;
  }

  if (editingId !== null) {
    return (
      <Div>
        <Header>{editingId === 'new' ? 'Новый документ' : 'Редактирование документа'}</Header>
        <FormItem top="Название">
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </FormItem>
        <FormItem top="Пункты (по одному в строке)">
          <Textarea value={form.items} onChange={(e) => setForm({ ...form, items: e.target.value })} rows={5} />
        </FormItem>
        <FormItem top="Формы (по одной в строке: Название | URL)">
          <Textarea value={form.forms} onChange={(e) => setForm({ ...form, forms: e.target.value })} rows={4} />
        </FormItem>
        <FormItem top="Порядок сортировки">
          <Input
            type="number"
            value={form.sort_order}
            onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
          />
        </FormItem>
        {saveMutation.error && (
          <FormStatus mode="error">{(saveMutation.error as Error).message}</FormStatus>
        )}
        <Div className="admin-actions">
          <Button
            size="l"
            loading={saveMutation.isPending}
            disabled={!form.title.trim()}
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
    <Group header={<Header>Документы ({(data ?? []).length})</Header>}>
      <Div>
        <Button size="l" stretched onClick={startCreate}>
          + Добавить документ
        </Button>
      </Div>
      {(data ?? []).length === 0 ? (
        <Placeholder>Пока нет документов</Placeholder>
      ) : (
        (data ?? []).map((item) => (
          <SimpleCell
            key={item.id}
            subtitle={`#${item.sort_order} · пунктов: ${(item.items ?? []).length}, форм: ${(item.forms ?? []).length}`}
            onClick={() => startEdit(item)}
            after={
              <Button
                mode="tertiary"
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm('Удалить документ?')) deleteMutation.mutate(item.id);
                }}
              >
                Удалить
              </Button>
            }
          >
            {item.title}
          </SimpleCell>
        ))
      )}
    </Group>
  );
};
