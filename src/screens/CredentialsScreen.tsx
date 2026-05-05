import React, { useState } from 'react';
import { Box, Text, useInput, TextInput } from '../ink-compat.js';
import { Logo, Label, Muted, ErrorText, KeyHints } from '../components.js';

// ── Edit credentials screen ───────────────────────────────────────────────────

interface EditCredsProps {
  existingEmail: string;
  existingPassword: string;
  onSave: (email: string, password: string) => void;
  onBack: () => void;
}

export function EditCredentialsScreen({ existingEmail, existingPassword, onSave, onBack }: EditCredsProps) {
  const [email, setEmail] = useState(existingEmail);
  const [password, setPassword] = useState(existingPassword);
  const [focused, setFocused] = useState<'email' | 'password'>('email');
  const [err, setErr] = useState('');

  useInput((_input, key) => {
    if (key.escape) { onBack(); return; }
    if (key.return) {
      if (focused === 'email') { setFocused('password'); return; }
      if (!email.trim() || !password.trim()) { setErr('Both fields are required'); return; }
      setErr('');
      onSave(email.trim(), password);
    }
    if (key.tab || key.downArrow) setFocused(f => f === 'email' ? 'password' : 'email');
    if (key.upArrow) setFocused(f => f === 'password' ? 'email' : 'password');
  });

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />
      <Label>EDIT CREDENTIALS</Label>
      <Box height={1} />

      <Box flexDirection="column" gap={1}>
        <Box flexDirection="column">
          <Text color="cyan">Email</Text>
          <Box gap={0}>
            <Text color="yellow">{`> `}</Text>
            {focused === 'email'
              ? <TextInput value={email} onChange={setEmail} onSubmit={() => setFocused('password')} />
              : <Text color="white">{email}</Text>}
          </Box>
        </Box>

        <Box flexDirection="column">
          <Text color="cyan">Password</Text>
          <Box gap={0}>
            <Text color="yellow">{`> `}</Text>
            {focused === 'password'
              ? <TextInput value={password} onChange={setPassword} onSubmit={() => {
                  if (!email.trim() || !password.trim()) { setErr('Both fields are required'); return; }
                  setErr('');
                  onSave(email.trim(), password);
                }} />
              : <Text color="white">{password}</Text>}
          </Box>
        </Box>
      </Box>

      <Box height={1} />
      {err ? <ErrorText>{err}</ErrorText> : null}

      <KeyHints hints={[
        { key: 'Enter', desc: 'next / save' },
        { key: 'Tab / ↓↑', desc: 'switch field' },
        { key: 'Esc', desc: 'cancel' },
      ]} />
    </Box>
  );
}

// ── Edit base URL screen ──────────────────────────────────────────────────────

interface EditUrlProps {
  currentUrl: string;
  onSave: (url: string) => void;
  onBack: () => void;
}

export function EditBaseUrlScreen({ currentUrl, onSave, onBack }: EditUrlProps) {
  const [url, setUrl] = useState(currentUrl);

  useInput((_input, key) => {
    if (key.escape) onBack();
  });

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />
      <Label>EDIT API BASE URL</Label>
      <Muted>Current: {currentUrl}</Muted>
      <Box height={1} />
      <Text color="cyan">New URL</Text>
      <Box gap={0}>
        <Text color="yellow">{`> `}</Text>
        <TextInput value={url} onChange={setUrl} onSubmit={() => { if (url.trim()) onSave(url.trim()); }} />
      </Box>
      <KeyHints hints={[
        { key: 'Enter', desc: 'save' },
        { key: 'Esc', desc: 'cancel' },
      ]} />
    </Box>
  );
}



