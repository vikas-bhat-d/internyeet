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

export function App() {
  const [cfg, setCfg] = useState(loadConfig);
  const [creds, setCreds] = useState<Credentials | null>(loadCredentials);
  const [client, setClient] = useState<ApiClient>(() => new ApiClient(loadConfig().baseUrl));

  const session = loadSession();
  const [internship, setInternship] = useState<Internship | null>(
    session ? { id: session.internshipId, title: session.internshipTitle } : null
  );
  const [skillState, setSkillState] = useState<{ ids: string[]; names: string[] }>({
    ids: session?.skillIds ?? [],
    names: session?.skillNames ?? [],
  });
  const [dataPath, setDataPath] = useState(session?.dataPath ?? '');
  const [entries, setEntries] = useState<DiaryEntry[]>([]);

  const [screen, setScreen] = useState<Screen>(creds ? 'login' : 'login');
  const [subScreen, setSubScreen] = useState<'none' | 'editCreds' | 'editUrl'>('none');
  const [notif, setNotif] = useState<Notif | undefined>();
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | undefined>();

  const notify = (message: string, isError = false) => setNotif({ message, isError });

  // ── Login ─────────────────────────────────────────────────────────────────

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

  // ── Main menu selects ─────────────────────────────────────────────────────

  const handleMainSelect = useCallback((idx: number) => {
    switch (idx) {
      case 0: // Submit
        if (!internship) { notify('Select an internship first', true); return; }
        if (!dataPath) { notify('Set a data file first', true); return; }
        if (skillState.ids.length === 0) { notify('Select skills first', true); return; }
        setScreen('submit');
        break;
      case 1: setScreen('internshipSelect'); break;
      case 2: setScreen('skills'); break;
      case 3: setScreen('dataPath'); break;
      case 4: setScreen('config'); break;
      case 5: process.exit(0); break;
    }
  }, [internship, dataPath, skillState]);

  // ── Config sub-screens ────────────────────────────────────────────────────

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

  // ── Persist session helper ────────────────────────────────────────────────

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

  // ── Render ────────────────────────────────────────────────────────────────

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

  if (screen === 'internshipSelect') {
    return (
      <InternshipSelectScreen
        onFetch={() => client.fetchInternships()}
        onSelect={(int) => {
          setInternship(int);
          persistSession(int, dataPath, skillState.ids, skillState.names);
          setScreen('main');
          notify(`Internship set: ${int.title}`);
        }}
        onBack={() => setScreen('main')}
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
          setScreen('main');
          notify(`${skills.length} skill(s) selected`);
        }}
        onBack={() => setScreen('main')}
      />
    );
  }

  if (screen === 'dataPath') {
    return (
      <DataPathScreen
        currentPath={dataPath}
        onConfirm={(p, ents) => {
          setDataPath(p);
          setEntries(ents);
          persistSession(internship, p, skillState.ids, skillState.names);
          setScreen('main');
          notify(`Loaded ${ents.length} entries from ${p}`);
        }}
        onBack={() => setScreen('main')}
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
        onDone={() => { setScreen('main'); notify('Submission complete!'); }}
      />
    );
  }

  if (screen === 'stats') {
    return (
      <StatsScreen
        entries={entries}
        internshipTitle={internship?.title ?? 'N/A'}
        skillNames={skillState.names}
        onBack={() => setScreen('main')}
      />
    );
  }

  // ── Main menu (default) ───────────────────────────────────────────────────
  return (
    <MainMenuScreen
      email={creds?.email ?? ''}
      internshipTitle={internship?.title}
      dataPath={dataPath}
      selectedSkills={skillState.names}
      notification={notif}
      onSelect={handleMainSelect}
    />
  );
}


