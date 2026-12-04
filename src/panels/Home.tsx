import { FC, useState } from 'react';
import { Panel, PanelHeader, Button } from '@vkontakte/vkui';
import { NavIdProps } from '@vkontakte/vkui';
import { useRouteNavigator } from '@vkontakte/vk-mini-apps-router';
import vkBridge from '@vkontakte/vk-bridge';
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
import branchesData from '../data/branches.json';
import documentsData from '../data/documents.json';
import faqData from '../data/faq.json';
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

export const Home: FC<HomeProps> = ({ id }) => {
  const routeNavigator = useRouteNavigator();
  const [state, setState] = useState<BotStateType>(BotState.MAIN_MENU);
  const [context, setContext] = useState<BotContext>({});
  const [applicationNumber, setApplicationNumber] = useState<string>('');

  const handlerResult = handleState(state, context);
  const panelName = handlerResult.panel;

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

  const handlePracticeSubmit = (data: PracticeFormData) => {
    setApplicationNumber(Date.now().toString().slice(-6));
    handleAction('SUBMIT_FORM', { ...context, practiceForm: { step: 1, data } });
  };

  const handlePracticeCancel = () => {
    handleAction('CANCEL_FORM');
  };

  const renderPanel = () => {
    switch (panelName) {
      case 'MainMenu':
        return <MainMenu onButtonClick={(action) => handleAction(action as BotActionType)} />;

      case 'ContactInfo': {
        const branch = context.selectedBranchId
          ? branchesData.find((b) => b.id === context.selectedBranchId) || null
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
            documents={documentsData}
            onBack={handleBack}
            onSelectDoc={handleSelectDoc}
          />
        );

      case 'DocDetail': {
        const doc = documentsData.find((d) => d.id === context.selectedDocId);
        return doc ? (
          <DocDetail
            doc={doc}
            onBack={() => handleAction('NAVIGATE_DOCS')}
          />
        ) : (
          <DocsList
            documents={documentsData}
            onBack={handleBack}
            onSelectDoc={handleSelectDoc}
          />
        );
      }

      case 'BranchList':
        return (
          <BranchList
            branches={branchesData}
            onBack={handleBack}
            onSelectBranch={handleSelectBranch}
          />
        );

      case 'BranchCard': {
        const selectedBranch = branchesData.find((b) => b.id === context.selectedBranchId);
        return selectedBranch ? (
          <BranchCard
            branch={selectedBranch}
            onBack={() => handleAction('NAVIGATE_BRANCHES')}
            onPractice={() => handleAction('NAVIGATE_PRACTICE')}
            onContact={() => handleAction('NAVIGATE_CONTACT')}
          />
        ) : (
          <BranchList
            branches={branchesData}
            onBack={handleBack}
            onSelectBranch={handleSelectBranch}
          />
        );
      }

      case 'PracticeForm':
        return (
          <PracticeForm
            branches={branchesData}
            initialBranchId={context.selectedBranchId}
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
        const formBranch = branchesData.find((b) => b.id === formBranchId);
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
        return <FAQ faq={faqData} onBack={handleBack} />;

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
        return <MainMenu onButtonClick={(action) => handleAction(action as BotActionType)} />;
    }
  };

  return (
    <Panel id={id}>
      <PanelHeader
        after={
          <Button size="s" mode="tertiary" onClick={() => routeNavigator.push('/admin')}>
            Админ
          </Button>
        }
      >
        Практика Газпром трансгаз Югорск
      </PanelHeader>
      <div className="panel-content">{renderPanel()}</div>
    </Panel>
  );
};
