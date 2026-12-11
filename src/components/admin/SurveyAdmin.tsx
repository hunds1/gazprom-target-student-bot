import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Div,
  FormItem,
  Input,
  Button,
  Spinner,
  SimpleCell,
  Placeholder,
  Group,
  Header,
  FormStatus,
  Select,
  Checkbox,
} from '@vkontakte/vkui';
import { surveyOptionsApi } from '../../api';
import type { SurveyOptionInput, SurveyOptionRow } from '../../api/types';
import { SURVEY_QUESTIONS } from '../../types';

interface FormState {
  question_key: string;
  label: string;
  value: string;
  sort_order: string;
  allows_custom: boolean;
}

const QUESTION_OPTIONS = SURVEY_QUESTIONS.map((q) => ({ value: q.key, label: q.title }));

const emptyForm: FormState = {
  question_key: SURVEY_QUESTIONS[0]?.key ?? 'dormitory',
  label: '',
  value: '',
  sort_order: '0',
  allows_custom: false,
};

/**
 * Раздел админки: редактирование вариантов ответа списковых вопросов опроса.
 * Позволяет добавлять/удалять/переупорядочивать варианты (например, «Свое жилье»
 * в вопросе о проживании или «Другое» с вводом суммы в бюджете на проезд).
 */
export const SurveyAdmin = () => {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const { data, isLoading, error } = useQuery({
    queryKey: ['survey-options'],
    queryFn: surveyOptionsApi.fetchSurveyOptions,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['survey-options'] });
    // Опции формы кэшируются под ключом каталога — сбрасываем и его.
    queryClient.invalidateQueries({ queryKey: ['catalog', 'survey-options'] });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const label = form.label.trim();
      const payload: SurveyOptionInput = {
        question_key: form.question_key,
        label,
        // Если значение не задано — сохраняется текст варианта.
        value: form.value.trim() || label,
        sort_order: Number(form.sort_order) || 0,
        allows_custom: form.allows_custom,
      };
      if (editingId === 'new') return surveyOptionsApi.createSurveyOption(payload);
      return surveyOptionsApi.updateSurveyOption(editingId as number, payload);
    },
    onSuccess: () => {
      invalidate();
      setEditingId(null);
      setForm(emptyForm);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => surveyOptionsApi.deleteSurveyOption(id),
    onSuccess: invalidate,
  });

  const startCreate = (questionKey: string) => {
    const maxSortOrder = (data ?? [])
      .filter((item) => item.question_key === questionKey)
      .reduce((max, item) => Math.max(max, item.sort_order), 0);
    setForm({ ...emptyForm, question_key: questionKey, sort_order: String(maxSortOrder + 10) });
    setEditingId('new');
  };

  const startEdit = (item: SurveyOptionRow) => {
    setForm({
      question_key: item.question_key,
      label: item.label,
      value: item.value,
      sort_order: String(item.sort_order),
      allows_custom: item.allows_custom,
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
    return <FormStatus mode="error">Ошибка загрузки опций: {(error as Error).message}</FormStatus>;
  }

  if (editingId !== null) {
    return (
      <Div>
        <Header>{editingId === 'new' ? 'Новый вариант ответа' : 'Редактирование варианта'}</Header>
        <FormItem top="Вопрос">
          <Select
            value={form.question_key}
            onChange={(e) => setForm({ ...form, question_key: e.target.value })}
            options={QUESTION_OPTIONS}
          />
        </FormItem>
        <FormItem top="Текст варианта">
          <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
        </FormItem>
        <FormItem top="Значение (что сохраняется в заявке; если пусто — берётся текст варианта)">
          <Input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
        </FormItem>
        <FormItem top="Порядок (меньше — выше в списке)">
          <Input
            type="number"
            value={form.sort_order}
            onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
          />
        </FormItem>
        <FormItem>
          <Checkbox
            checked={form.allows_custom}
            onChange={(e) => setForm({ ...form, allows_custom: e.target.checked })}
          >
            Свободный ввод (например, «Другое» — пользователь сам пишет сумму)
          </Checkbox>
        </FormItem>
        {saveMutation.error && (
          <FormStatus mode="error">{(saveMutation.error as Error).message}</FormStatus>
        )}
        <Div className="admin-actions">
          <Button
            size="l"
            loading={saveMutation.isPending}
            disabled={!form.label.trim()}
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

  const rows = data ?? [];

  return (
    <>
      {SURVEY_QUESTIONS.map((question) => {
        const items = rows.filter((item) => item.question_key === question.key);
        return (
          <Group key={question.key} header={<Header>{question.title}</Header>}>
            <Div>
              <Button size="m" stretched mode="secondary" onClick={() => startCreate(question.key)}>
                + Добавить вариант
              </Button>
            </Div>
            {items.length === 0 ? (
              <Placeholder>Нет вариантов</Placeholder>
            ) : (
              items.map((item) => (
                <SimpleCell
                  key={item.id}
                  subtitle={`#${item.sort_order} · значение: ${item.value}${
                    item.allows_custom ? ' · свободный ввод' : ''
                  }`}
                  onClick={() => startEdit(item)}
                  after={
                    <Button
                      mode="tertiary"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm('Удалить вариант?')) deleteMutation.mutate(item.id);
                      }}
                    >
                      Удалить
                    </Button>
                  }
                >
                  {item.label}
                </SimpleCell>
              ))
            )}
          </Group>
        );
      })}
    </>
  );
};
