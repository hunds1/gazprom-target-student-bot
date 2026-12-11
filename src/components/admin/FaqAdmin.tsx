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
import { faqApi } from '../../api';
import type { FaqInput } from '../../api/types';

interface FormState {
  question: string;
  answer: string;
  keywords: string;
  sort_order: string;
}

const emptyForm: FormState = { question: '', answer: '', keywords: '', sort_order: '0' };

/** Раздел админки: управление FAQ. */
export const FaqAdmin = () => {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const { data, isLoading, error } = useQuery({
    queryKey: ['faq'],
    queryFn: faqApi.fetchFaq,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload: FaqInput = {
        question: form.question.trim(),
        answer: form.answer.trim(),
        keywords: form.keywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
        sort_order: Number(form.sort_order) || 0,
      };
      if (editingId === 'new') return faqApi.createFaq(payload);
      return faqApi.updateFaq(editingId as number, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faq'] });
      setEditingId(null);
      setForm(emptyForm);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => faqApi.deleteFaq(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['faq'] }),
  });

  const startCreate = () => {
    // Новый вопрос получает sort_order больше максимального — встаёт в конец
    // списка и не конфликтует с уже существующими вопросами.
    const maxSortOrder = (data ?? []).reduce((max, item) => Math.max(max, item.sort_order), 0);
    setForm({ ...emptyForm, sort_order: String(maxSortOrder + 10) });
    setEditingId('new');
  };

  const startEdit = (item: { id: number; question: string; answer: string; keywords: string[]; sort_order: number }) => {
    setForm({
      question: item.question,
      answer: item.answer,
      keywords: (item.keywords ?? []).join(', '),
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
    return <FormStatus mode="error">Ошибка загрузки FAQ: {(error as Error).message}</FormStatus>;
  }

  if (editingId !== null) {
    return (
      <Div>
        <Header>{editingId === 'new' ? 'Новый вопрос' : 'Редактирование вопроса'}</Header>
        <FormItem top="Вопрос">
          <Input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
        </FormItem>
        <FormItem top="Ответ">
          <Textarea value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} rows={5} />
        </FormItem>
        <FormItem top="Ключевые слова (через запятую)">
          <Input value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} />
        </FormItem>
        <FormItem top="Порядок сортировки (меньше — выше в списке)">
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
            disabled={!form.question.trim() || !form.answer.trim()}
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
    <Group header={<Header>Вопросы FAQ ({(data ?? []).length})</Header>}>
      <Div>
        <Button size="l" stretched onClick={startCreate}>
          + Добавить вопрос
        </Button>
      </Div>
      {(data ?? []).length === 0 ? (
        <Placeholder>Пока нет вопросов</Placeholder>
      ) : (
        (data ?? []).map((item) => (
          <SimpleCell
            key={item.id}
            subtitle={`#${item.sort_order} · ${(item.keywords ?? []).join(', ')}`}
            onClick={() => startEdit(item)}
            after={
              <Button
                mode="tertiary"
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm('Удалить вопрос?')) deleteMutation.mutate(item.id);
                }}
              >
                Удалить
              </Button>
            }
          >
            {item.question}
          </SimpleCell>
        ))
      )}
    </Group>
  );
};
