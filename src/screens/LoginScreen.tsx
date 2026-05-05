import React, { useState } from 'react';
import { Box, Text, useInput, TextInput } from '../ink-compat.js';
import { Logo, Label, Muted, ErrorText, KeyHints, Spinner, NotificationBanner } from '../components.js';

interface Props {
  existingEmail?: string;
  existingPassword?: string;
  onSubmit: (email: string, password: string) => void;
  error?: string;
  loading?: boolean;
  notification?: { message: string; isError: boolean };
}

type Field = 'email' | 'password';

export function LoginScreen({ existingEmail = '', existingPassword = '', onSubmit, error, loading, notification }: Props) {
  const [email, setEmail] = useState(existingEmail);
  const [password, setPassword] = useState(existingPassword);
  const [focused, setFocused] = useState<Field>('email');
  const [localErr, setLocalErr] = useState('');

  useInput((input, key) => {
    if (loading) return;
    if (key.return) {
      if (focused === 'email') {
        setFocused('password');
        return;
      }
      // submit
      if (!email.trim() || !password.trim()) {
        setLocalErr('Both email and password are required');
        return;
      }
      setLocalErr('');
      onSubmit(email.trim(), password);
    }
    if (key.tab || (key.downArrow)) {
      setFocused(f => f === 'email' ? 'password' : 'email');
    }
    if (key.upArrow) {
      setFocused(f => f === 'password' ? 'email' : 'password');
    }
    if (key.escape) {
      process.exit(0);
    }
  });

  const displayErr = error || localErr;

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />

      {notification && <NotificationBanner message={notification.message} isError={notification.isError} />}

      <Label>SIGN IN</Label>
      <Muted>Enter your VTU InternYet credentials</Muted>
      <Box height={1} />

      <Box flexDirection="column" gap={1}>
        {/* Email field */}
        <Box flexDirection="column">
          <Text color="cyan">Email</Text>
          <Box gap={0}>
            <Text color="yellow">{`> `}</Text>
            {focused === 'email' ? (
              <TextInput value={email} onChange={setEmail} onSubmit={() => setFocused('password')} />
            ) : email ? (
              <Text color="white">{email}</Text>
            ) : (
              <Text color="gray">you@example.com</Text>
            )}
          </Box>
        </Box>

        {/* Password field */}
        <Box flexDirection="column">
          <Text color="cyan">Password</Text>
          <Box gap={0}>
            <Text color="yellow">{`> `}</Text>
            {focused === 'password' ? (
              <TextInput
                value={password}
                onChange={setPassword}
                onSubmit={() => {
                  if (!email.trim() || !password.trim()) {
                    setLocalErr('Both email and password are required');
                    return;
                  }
                  setLocalErr('');
                  onSubmit(email.trim(), password);
                }}
              />
            ) : password ? (
              <Text color="white">{'•'.repeat(password.length)}</Text>
            ) : (
              <Text color="gray">password</Text>
            )}
          </Box>
        </Box>
      </Box>

      <Box height={1} />

      {loading ? (
        <Spinner label="Logging in…" />
      ) : displayErr ? (
        <ErrorText>{displayErr}</ErrorText>
      ) : null}

      {existingEmail && !loading ? (
        <Box marginTop={1}>
          <Text color="yellow">↑ Existing credentials loaded — press Enter to log in</Text>
        </Box>
      ) : null}

      <KeyHints hints={[
        { key: 'Enter', desc: 'next / submit' },
        { key: 'Tab / ↓↑', desc: 'switch field' },
        { key: 'Esc', desc: 'quit' },
      ]} />
    </Box>
  );
}



