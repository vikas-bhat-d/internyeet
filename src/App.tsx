import React, { useState, useCallback } from 'react';
import { Box } from './ink-compat.js';
import type { Screen, Credentials, Skill, Internship, DiaryEntry, SavedSession } from './types.js';
import { ApiClient } from './api.js';
import {
  loadCredentials, saveCredentials, deleteCredentials,
  loadConfig, saveConfig, loadSession, saveSession,
} from './config.js';

import { LoginScreen } from './screens/LoginScreen.js';
import { MainMenuScreen } from './screens/MainMenuScreen.js';
import { ConfigScreen } from './screens/ConfigScreen.js';
import { EditCredentialsScreen, EditBaseUrlScreen } from './screens/CredentialsScreen.js';
import { InternshipSelectScreen } from './screens/InternshipScreen.js';
import { SkillsScreen } from './screens/SkillsScreen.js';
import { DataPathScreen } from './screens/DataPathScreen.js';
import { SubmitScreen } from './screens/SubmitScreen.js';
import { StatsScreen } from './screens/StatsScreen.js';

interface Notif {
  message: string;
  isError: boolean;
}

// Which top-level flow brought us into a sub-screen
type FlowContext = 'diary' | 'stats' | null;

export function App() {
  const [cfg, setCfg] = useState(loadConfig);
  const [creds, setCreds] = useState<Credentials | null>(loadCredentials);
  const [client, setClient] = useState<ApiClient>(() => new ApiClient(loadConfig().baseUrl));

  const session = loadSession();
  const [internship, setInternship] = useState<Internship | null>(
    session ? { id: session.internshipId, title: session.internshipTitle, company: '' } : null
  );
  const [skillState, setSkillState] = useState<{ ids: string[]; names: string[] }>({
    ids: session?.skillIds ?? [],
    names: session?.skillNames ?? [],
  });
  const [dataPath, setDataPath] = useState(session?.dataPath ?? '');
  const [entries, setEntries] = useState<DiaryEntry[]>([]);

  const [screen, setScreen] = useState<Screen>('login');
  const [flowContext, setFlowContext] = useState<FlowContext>(null);
  const [subScreen, setSubScreen] = useState<'none' | 'editCreds' | 'editUrl'>('none');
  const [notif, setNotif] = useState<Notif | undefined>();
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | undefined>();

  const notify = (message: string, isError = false) => setNotif({ message, isError });

  const goMain = useCallback((note?: string, err = false) => {
    setFlowContext(null);
    setScreen('main');
    if (note) notify(note, err);
  }, []);

  // â”€â”€ Login â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const handleLogin = useCallback(async (email: string, password: string) => {
    setLoginLoading(true);
    setLoginError(undefined);
    const newClient = new ApiClient(cfg.baseUrl);
    try {
      await newClient.login(email, password);
      const newCreds: Credentials = { email, password };
      saveCredentials(newCreds);
      setCreds(newCreds);
      setClient(newClient);
      setLoginLoading(false);
      setScreen('main');
      notify('Logged in successfully!');
    } catch (e) {
      setLoginError(String(e));
      setLoginLoading(false);
    }
  }, [cfg.baseUrl]);

  // â”€â”€ Main menu â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // 0 = Submit Diary Entry  1 = Get Stats  2 = Configure  3 = Quit

  const handleMainSelect = useCallback((idx: number) => {
    switch (idx) {
      case 0:
        setFlowContext('diary');
        setScreen('internshipSelect');
        break;
      case 1:
        setFlowContext('stats');
        setScreen('internshipSelect');
        break;
      case 2:
        setScreen('config');
        break;
      case 3:
        process.exit(0);
        break;
    }
  }, []);

  // â”€â”€ Config sub-screens â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const handleConfigSelect = useCallback((action: 'editCreds' | 'editUrl' | 'deleteCreds' | 'back') => {
    if (action === 'editCreds') setSubScreen('editCreds');
    else if (action === 'editUrl') setSubScreen('editUrl');
    else if (action === 'deleteCreds') {
      deleteCredentials();
      setCreds(null);
      setScreen('login');
      notify('Credentials deleted. Please log in again.');
    } else {
      setScreen('main');
    }
  }, []);

  // â”€â”€ Persist session â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const persistSession = (
    int: Internship | null,
    dp: string,
    ids: string[],
    names: string[]
  ) => {
    if (int) {
      saveSession({ internshipId: int.id, internshipTitle: int.title, dataPath: dp, skillIds: ids, skillNames: names });
    }
  };

  // â”€â”€ Render â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  if (screen === 'login') {
    return (
      <LoginScreen
        existingEmail={creds?.email}
        existingPassword={creds?.password}
        onSubmit={handleLogin}
        error={loginError}
        loading={loginLoading}
        notification={notif}
      />
    );
  }

  if (screen === 'config') {
    if (subScreen === 'editCreds') {
      return (
        <EditCredentialsScreen
          existingEmail={creds?.email ?? ''}
          existingPassword={creds?.password ?? ''}
          onSave={(email, password) => {
            const newCreds = { email, password };
            saveCredentials(newCreds);
            setCreds(newCreds);
            const newClient = new ApiClient(cfg.baseUrl);
            newClient.login(email, password).catch(() => {});
            setClient(newClient);
            setSubScreen('none');
            notify('Credentials updated!');
          }}
          onBack={() => setSubScreen('none')}
        />
      );
    }
    if (subScreen === 'editUrl') {
      return (
        <EditBaseUrlScreen
          currentUrl={cfg.baseUrl}
          onSave={(url) => {
            const newCfg = { baseUrl: url };
            saveConfig(newCfg);
            setCfg(newCfg);
            setClient(new ApiClient(url));
            setSubScreen('none');
            notify('API URL updated!');
          }}
          onBack={() => setSubScreen('none')}
        />
      );
    }
    return (
      <ConfigScreen
        email={creds?.email ?? ''}
        baseUrl={cfg.baseUrl}
        onEditCredentials={() => handleConfigSelect('editCreds')}
        onDeleteCredentials={() => handleConfigSelect('deleteCreds')}
        onEditBaseUrl={() => handleConfigSelect('editUrl')}
        onBack={() => { setScreen('main'); setSubScreen('none'); }}
      />
    );
  }

  // â”€â”€ Internship select (shared by diary + stats flows) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  if (screen === 'internshipSelect') {
    return (
      <InternshipSelectScreen
        onFetch={() => client.fetchInternships()}
        onSelect={(int) => {
          setInternship(int);
          if (flowContext === 'stats') {
            setScreen('stats');
          } else {
            // diary flow: go to data file step
            setScreen('dataPath');
          }
        }}
        onBack={() => goMain()}
      />
    );
  }

  // â”€â”€ Diary flow: data file â†’ skills â†’ submit â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  if (screen === 'dataPath') {
    return (
      <DataPathScreen
        currentPath={dataPath}
        onConfirm={(p, ents) => {
          setDataPath(p);
          setEntries(ents);
          setScreen('skills');
        }}
        onBack={() => setScreen('internshipSelect')}
      />
    );
  }

  if (screen === 'skills') {
    return (
      <SkillsScreen
        onFetch={() => client.fetchSkills()}
        preSelectedIds={skillState.ids.map(Number)}
        onConfirm={(skills) => {
          const ids = skills.map(s => String(s.id));
          const names = skills.map(s => s.name);
          setSkillState({ ids, names });
          persistSession(internship, dataPath, ids, names);
          setScreen('submit');
        }}
        onBack={() => setScreen('dataPath')}
      />
    );
  }

  if (screen === 'submit') {
    return (
      <SubmitScreen
        client={client}
        internshipId={internship!.id}
        internshipTitle={internship!.title}
        entries={entries}
        skillIds={skillState.ids}
        skillNames={skillState.names}
        onDone={() => goMain('Submission complete!')}
      />
    );
  }

  // â”€â”€ Stats flow â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  if (screen === 'stats') {
    return (
      <StatsScreen
        client={client}
        internshipId={internship!.id}
        internshipTitle={internship!.title}
        onBack={() => goMain()}
      />
    );
  }

  // â”€â”€ Main menu (default) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  return (
    <MainMenuScreen
      email={creds?.email ?? ''}
      notification={notif}
      onSelect={handleMainSelect}
    />
  );
}
