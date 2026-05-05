import React, { useState } from 'react';
import { Box, Text, useInput } from '../ink-compat.js';
import { Logo, Label, Muted, KeyHints, MenuItem } from '../components.js';

interface Props {
  email: string;
  baseUrl: string;
  onEditCredentials: () => void;
  onDeleteCredentials: () => void;
  onEditBaseUrl: () => void;
  onBack: () => void;
}

const OPTIONS = [
  'Edit credentials (email / password)',
  'Delete saved credentials',
  'Edit API base URL',
  '← Back',
];

export function ConfigScreen({ email, baseUrl, onEditCredentials, onDeleteCredentials, onEditBaseUrl, onBack }: Props) {
  const [cursor, setCursor] = useState(0);

  useInput((input, key) => {
    if (key.upArrow || input === 'k') setCursor(c => Math.max(0, c - 1));
    else if (key.downArrow || input === 'j') setCursor(c => Math.min(OPTIONS.length - 1, c + 1));
    else if (key.return) {
      if (cursor === 0) onEditCredentials();
      else if (cursor === 1) onDeleteCredentials();
      else if (cursor === 2) onEditBaseUrl();
      else onBack();
    } else if (key.escape) {
      onBack();
    }
  });

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />
      <Label>CONFIGURATION</Label>
      <Box height={1} />
      <Muted>Email    : {email}</Muted>
      <Muted>API URL  : {baseUrl}</Muted>
      <Box height={1} />
      <Box flexDirection="column">
        {OPTIONS.map((opt, i) => (
          <MenuItem key={i} label={opt} selected={cursor === i} />
        ))}
      </Box>
      <KeyHints hints={[
        { key: '↑↓', desc: 'navigate' },
        { key: 'Enter', desc: 'select' },
        { key: 'Esc', desc: 'back' },
      ]} />
    </Box>
  );
}


