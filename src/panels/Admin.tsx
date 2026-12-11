import { useState } from 'react';
import { Panel, PanelHeader, Tabs, TabsItem, Div, Spinner, Button, Placeholder } from '@vkontakte/vkui';
import { NavIdProps } from '@vkontakte/vkui';
import { useAuth } from '../hooks/useAuth';
import { authApi } from '../api';
import {
  AdminLogin,
  BranchesAdmin,
  FaqAdmin,
  DocumentsAdmin,
  ApplicationsAdmin,
  SurveyAdmin,
} from '../components/admin';
import '../components/admin/admin.css';

type AdminTab = 'applications' | 'branches' | 'faq' | 'documents' | 'survey';

/**
 * Панель администратора.
 * Доступ по Supabase Auth (email/пароль). После входа доступны разделы
 * «Заявки», «Филиалы», «FAQ», «Документы».
 */
export const Admin = ({ id }: NavIdProps) => {
  const { isAuthenticated, loading, isConfigured } = useAuth();
  const [tab, setTab] = useState<AdminTab>('applications');

  const handleLogout = () => {
    void authApi.signOut();
  };

  const renderContent = () => {
    switch (tab) {
      case 'branches':
        return <BranchesAdmin />;
      case 'faq':
        return <FaqAdmin />;
      case 'documents':
        return <DocumentsAdmin />;
      case 'survey':
        return <SurveyAdmin />;
      case 'applications':
      default:
        return <ApplicationsAdmin />;
    }
  };

  if (!isConfigured) {
    return (
      <Panel id={id}>
        <PanelHeader>Админ-панель</PanelHeader>
        <Div>
          <Placeholder>
            Supabase не настроен. Задайте VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY в .env
            и перезапустите dev-сервер.
          </Placeholder>
        </Div>
      </Panel>
    );
  }

  if (loading) {
    return (
      <Panel id={id}>
        <PanelHeader>Админ-панель</PanelHeader>
        <Div>
          <Spinner size="l" />
        </Div>
      </Panel>
    );
  }

  if (!isAuthenticated) {
    return (
      <Panel id={id}>
        <PanelHeader>Админ-панель</PanelHeader>
        <AdminLogin />
      </Panel>
    );
  }

  return (
    <Panel id={id}>
      <PanelHeader>Админ-панель</PanelHeader>
      <Tabs>
        <TabsItem selected={tab === 'applications'} onClick={() => setTab('applications')}>
          Заявки
        </TabsItem>
        <TabsItem selected={tab === 'branches'} onClick={() => setTab('branches')}>
          Филиалы
        </TabsItem>
        <TabsItem selected={tab === 'faq'} onClick={() => setTab('faq')}>
          FAQ
        </TabsItem>
        <TabsItem selected={tab === 'documents'} onClick={() => setTab('documents')}>
          Документы
        </TabsItem>
        <TabsItem selected={tab === 'survey'} onClick={() => setTab('survey')}>
          Опрос
        </TabsItem>
      </Tabs>
      <Div>
        <Button size="m" mode="secondary" onClick={handleLogout}>
          Выйти
        </Button>
      </Div>
      {renderContent()}
    </Panel>
  );
};
