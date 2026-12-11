import { FC, ReactNode, useState } from 'react';
import { Panel, PanelHeader, Snackbar } from '@vkontakte/vkui';
import { useRouteNavigator } from '@vkontakte/vk-mini-apps-router';
import { NavIdProps } from '@vkontakte/vkui';
import vkBridge, { parseURLSearchParamsForGetLaunchParams } from '@vkontakte/vk-bridge';
import './Home.css';

import { BotState, BotContext, BotStateType, BotActionType } from '../bot/states';
import { transition } from '../bot/machine';
import { handleState } from '../bot/handlers';
import { MainMenu } from '../components';
import {
  ContactInfo,
  DocsList,
  DocDetail,
  BranchList,
  BranchCard,
  PracticeForm,
  FormSuccess,
  FormCancel,
  FAQ,
  Requirements,
  RemindersStub,
} from '../components/panels';
import { CatalogSkeleton, CatalogError } from '../components/CatalogState';
import { useBranches, useDocuments, useFaq, useSurveyOptions } from '../hooks/useCatalog';
import { applicationsApi } from '../api';
import requirementsData from '../data/requirements.json';
import { PracticeFormData } from '../types';

export interface HomeProps extends NavIdProps {
}

type VkSend = (method: string, params?: Record<string, unknown>) => Promise<unknown>;

/**
 * Отправка метода VK Bridge с логированием ошибок.
 * Тип приводим вручную, чтобы не зависеть от версии типов vk-bridge.
 */
const sendVk = (method: string, params: Record<string, unknown>) => {
  const send = vkBridge.send as unknown as VkSend;
  void send.call(vkBridge, method, params).catch((error: unknown) => {
    console.error(`VK Bridge ${method}:`, error);
  });
};

/**
 * Извлекает читаемое сообщение из ошибки Supabase/PostgREST.
 * PostgrestError — не instanceof Error, поэтому читаем его поля вручную,
 * чтобы не терять реальную причину (например, отсутствующую колонку).
 */
const describeError = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null) {
    const e = error as { message?: string; details?: string; hint?: string; code?: string };
    const parts = [e.message, e.details, e.hint, e.code ? `код ${e.code}` : undefined].filter(
      (part): part is string => Boolean(part)
    );
    if (parts.length > 0) return parts.join(' · ');
  }
  return 'Не удалось отправить заявку. Попробуйте позже.';
};

export const Home: FC<HomeProps> = ({ id }) => {
  const [state, setState] = useState<BotStateType>(BotState.MAIN_MENU);
  const [context, setContext] = useState<BotContext>({});
  const [applicationNumber, setApplicationNumber] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState<ReactNode | null>(null);

  const branchesQuery = useBranches();
  const documentsQuery = useDocuments();
  const faqQuery = useFaq();
  const surveyOptionsQuery = useSurveyOptions();
  const { branches } = branchesQuery;
  const { documents } = documentsQuery;
  const { faq } = faqQuery;
  const { options: surveyOptions } = surveyOptionsQuery;

  const handlerResult = handleState(state, context);
  const panelName = handlerResult.panel;
  const routeNavigator = useRouteNavigator();

  /** Скрытый вход в админку (5 тапов по заголовку главного меню). */
  const handleAdminTrigger = () => {
    routeNavigator.push('/admin');
  };

  /**
   * Единая точка перехода.
   * nextContext передаётся явно, чтобы не терять данные при batched setState.
   */
  const handleAction = (action: BotActionType, nextContext: BotContext = context) => {
    const result = transition(state, action, nextContext);
    setState(result.nextState);
    setContext(result.context);
  };

  const handleBack = () => {
    handleAction('NAVIGATE_MAIN_MENU');
  };

  const handleCall = (phone: string) => {
    sendVk('VKWebAppOpenPhoneNumber', { phone_number: phone });
  };

  const handleEmail = (email: string) => {
    sendVk('VKWebAppOpenEmail', { email });
  };

  const handleSelectDoc = (docId: number) => {
    handleAction('SELECT_DOC', { ...context, selectedDocId: docId });
  };

  const handleSelectBranch = (branchId: number) => {
    handleAction('SELECT_BRANCH', { ...context, selectedBranchId: branchId });
  };

  /**
   * Отправка заявки на практику.
   * Заявка сохраняется в Supabase (public.practice_applications),
   * номер заявки приходит с бэкенда и показывается на экране успеха.
   */
  const handlePracticeSubmit = async (data: PracticeFormData) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const { vk_user_id } = parseURLSearchParamsForGetLaunchParams(window.location.search);
      const application = await applicationsApi.submitApplication({
        // Шаг 1. Личные данные
        is_adult: data.isAdult,
        full_name: data.fullName,
        university: data.university || null,
        education_level: data.educationLevel || null,
        course: data.course,
        study_form: data.studyForm || null,
        // Шаг 2. Образование и практика
        direction: data.direction,
        practice_type: data.practiceType || null,
        has_profession: data.hasProfession,
        profession: data.hasProfession ? data.profession || null : null,
        start_date: data.startDate || null,
        end_date: data.endDate || null,
        // Шаг 3. Условия и локация
        region: data.region || null,
        ready_for_remote_village: data.readyForRemoteVillage,
        dormitory: data.dormitory || null,
        travel_budget: data.travelBudget || null,
        travel_budget_custom: data.travelBudgetCustom || null,
        branch_id: data.branchId || null,
        // Шаг 4. Контакты
        phone: data.phone || null,
        email: data.email || null,
        // Служебные
        vk_user_id: vk_user_id ?? null,
      });

      setApplicationNumber(application.application_number);
      handleAction('SUBMIT_FORM', { ...context, practiceForm: { step: 1, data } });
    } catch (error) {
      console.error('Ошибка отправки заявки:', error);
      setSnackbar(
        <Snackbar
          onClose={() => setSnackbar(null)}
          onClosed={() => setSnackbar(null)}
        >
          {describeError(error)}
        </Snackbar>
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePracticeCancel = () => {
    handleAction('CANCEL_FORM');
  };

  /** Какие справочные данные нужны текущей панели. */
  const getPanelDataState = () => {
    switch (panelName) {
      case 'ContactInfo':
      case 'BranchList':
      case 'BranchCard':
      case 'PracticeForm':
      case 'FormSuccess':
        return branchesQuery;
      case 'DocsList':
      case 'DocDetail':
        return documentsQuery;
      case 'FAQ':
        return faqQuery;
      default:
        return { isLoading: false, isError: false, refetch: () => undefined };
    }
  };

  const renderPanel = () => {
    switch (panelName) {
      case 'MainMenu':
        return (
          <MainMenu
            onButtonClick={(action) => handleAction(action as BotActionType)}
            onAdminTrigger={handleAdminTrigger}
          />
        );

      case 'ContactInfo': {
        const branch = context.selectedBranchId
          ? branches.find((b) => b.id === context.selectedBranchId) || null
          : null;
        return (
          <ContactInfo
            branch={branch}
            onBack={handleBack}
            onCall={handleCall}
            onEmail={handleEmail}
          />
        );
      }

      case 'DocsList':
        return (
          <DocsList
            documents={documents}
            onBack={handleBack}
            onSelectDoc={handleSelectDoc}
          />
        );

      case 'DocDetail': {
        const doc = documents.find((d) => d.id === context.selectedDocId);
        return doc ? (
          <DocDetail
            doc={doc}
            onBack={() => handleAction('NAVIGATE_DOCS')}
          />
        ) : (
          <DocsList
            documents={documents}
            onBack={handleBack}
            onSelectDoc={handleSelectDoc}
          />
        );
      }

      case 'BranchList':
        return (
          <BranchList
            branches={branches}
            onBack={handleBack}
            onSelectBranch={handleSelectBranch}
          />
        );

      case 'BranchCard': {
        const selectedBranch = branches.find((b) => b.id === context.selectedBranchId);
        return selectedBranch ? (
          <BranchCard
            branch={selectedBranch}
            onBack={() => handleAction('NAVIGATE_BRANCHES')}
            onPractice={() => handleAction('NAVIGATE_PRACTICE')}
            onContact={() => handleAction('NAVIGATE_CONTACT')}
          />
        ) : (
          <BranchList
            branches={branches}
            onBack={handleBack}
            onSelectBranch={handleSelectBranch}
          />
        );
      }

      case 'PracticeForm':
        return (
          <PracticeForm
            branches={branches}
            initialBranchId={context.selectedBranchId}
            surveyOptions={surveyOptions}
            onSubmit={handlePracticeSubmit}
            onCancel={handlePracticeCancel}
            onHome={handleBack}
          />
        );

      case 'FormCancel':
        return (
          <FormCancel
            onContinue={() => handleAction('CONTINUE_FORM')}
            onCancel={handleBack}
          />
        );

      case 'FormSuccess': {
        const formBranchId = context.practiceForm?.data?.branchId;
        const formBranch = branches.find((b) => b.id === formBranchId);
        const formEmail = formBranch?.email || 'hr@gazprom-transgaz-yugorsk.ru';
        return (
          <FormSuccess
            email={formEmail}
            applicationNumber={applicationNumber}
            onBack={handleBack}
          />
        );
      }

      case 'FAQ':
        return <FAQ faq={faq} onBack={handleBack} />;

      case 'Requirements':
        return (
          <Requirements
            requirements={requirementsData}
            onBack={handleBack}
          />
        );

      case 'RemindersStub':
        return <RemindersStub onBack={handleBack} />;

      default:
        return (
          <MainMenu
            onButtonClick={(action) => handleAction(action as BotActionType)}
            onAdminTrigger={handleAdminTrigger}
          />
        );
    }
  };

  const renderContent = () => {
    const dataState = getPanelDataState();
    if (dataState.isLoading) return <CatalogSkeleton />;
    if (dataState.isError) return <CatalogError onRetry={dataState.refetch} />;
    return renderPanel();
  };

  return (
    <Panel id={id}>
      <PanelHeader>Практика Газпром трансгаз Югорск</PanelHeader>
      <div className="panel-content">{renderContent()}</div>
      {snackbar}
    </Panel>
  );
};
