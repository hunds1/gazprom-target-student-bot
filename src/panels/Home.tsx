import { FC, useState } from 'react';
import { Panel, PanelHeader } from '@vkontakte/vkui';
import { NavIdProps } from '@vkontakte/vkui';

import { BotState, BotContext, BotStateType } from '../bot/states';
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
  FAQ,
  FAQAnswer,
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

export const Home: FC<HomeProps> = ({ id }) => {
  const [state, setState] = useState<BotStateType>(BotState.MAIN_MENU);
  const [context, setContext] = useState<BotContext>({});
  const [applicationNumber, setApplicationNumber] = useState<string>('');

  const handlerResult = handleState(state, context);
  const panelName = handlerResult.panel;

  const handleAction = (action: string) => {
    const result = transition(state, action as any, context);
    setState(result.nextState);
    setContext(result.context);
  };

  const handleBack = () => {
    handleAction('NAVIGATE_MAIN_MENU');
  };

  const handleCall = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const handleEmail = (email: string) => {
    window.location.href = `mailto:${email}`;
  };

  const handleSelectDoc = (docId: number) => {
    setContext({ ...context, selectedDocId: docId });
    handleAction('SELECT_DOC');
  };

  const handleSelectBranch = (branchId: number) => {
    setContext({ ...context, selectedBranchId: branchId });
    handleAction('SELECT_BRANCH');
  };

  const handlePracticeSubmit = (data: PracticeFormData) => {
    setApplicationNumber(Date.now().toString().slice(-6));
    setContext({ ...context, practiceForm: { step: 1, data } });
    handleAction('SUBMIT_FORM');
  };

  const handlePracticeCancel = () => {
    handleAction('CANCEL_FORM');
  };

  const handleSelectFaq = (faqId: number) => {
    setContext({ ...context, selectedFaqId: faqId });
    handleAction('SELECT_FAQ');
  };

  const renderPanel = () => {
    switch (panelName) {
      case 'MainMenu':
        return <MainMenu onButtonClick={handleAction} />;

      case 'ContactInfo':
        const branch = context.selectedBranchId
          ? branchesData.find(b => b.id === context.selectedBranchId) || null
          : null;
        return (
          <ContactInfo
            branch={branch}
            onBack={handleBack}
            onCall={handleCall}
            onEmail={handleEmail}
          />
        );

      case 'DocsList':
        return (
          <DocsList
            documents={documentsData}
            onBack={handleBack}
            onSelectDoc={handleSelectDoc}
          />
        );

      case 'DocDetail':
        const doc = documentsData.find(d => d.id === context.selectedDocId);
        return doc ? (
          <DocDetail
            doc={doc}
            onBack={() => handleAction('NAVIGATE_DOCS')}
          />
        ) : null;

      case 'BranchList':
        return (
          <BranchList
            branches={branchesData}
            onBack={handleBack}
            onSelectBranch={handleSelectBranch}
          />
        );

      case 'BranchCard':
        const selectedBranch = branchesData.find(b => b.id === context.selectedBranchId);
        return selectedBranch ? (
          <BranchCard
            branch={selectedBranch}
            onBack={() => handleAction('NAVIGATE_BRANCHES')}
            onPractice={() => handleAction('NAVIGATE_PRACTICE')}
            onContact={() => handleAction('NAVIGATE_CONTACT')}
          />
        ) : null;

      case 'PracticeForm':
        return (
          <PracticeForm
            branches={branchesData}
            onSubmit={handlePracticeSubmit}
            onCancel={handlePracticeCancel}
          />
        );

      case 'FormSuccess':
        const formBranchId = context.practiceForm?.data?.branchId;
        const formBranch = branchesData.find(b => b.id === formBranchId);
        const formEmail = formBranch?.email || 'hr@gazprom-transgaz-yugorsk.ru';
        return (
          <FormSuccess
            email={formEmail}
            applicationNumber={applicationNumber}
            onBack={handleBack}
          />
        );

      case 'FAQ':
        return (
          <FAQ
            faq={faqData}
            onBack={handleBack}
            onSelectFaq={handleSelectFaq}
          />
        );

      case 'FAQAnswer':
        const selectedFaq = faqData.find(f => f.id === context.selectedFaqId);
        return selectedFaq ? (
          <FAQAnswer
            faq={selectedFaq}
            onBack={() => handleAction('NAVIGATE_FAQ')}
          />
        ) : null;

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
        return <MainMenu onButtonClick={handleAction} />;
    }
  };

  return (
    <Panel id={id}>
      <PanelHeader>Практика Газпром трансгаз Югорск</PanelHeader>
      {renderPanel()}
    </Panel>
  );
};
