import React, { useState } from 'react';
import { Box, Text, useInput } from '../ink-compat.js';
import { Logo, Label, Muted, KeyHints, MenuItem, NotificationBanner } from '../components.js';

interface Props {
  email: string;
  notification?: { message: string; isError: boolean };
  onSelect: (index: number) => void;
}

const MENU = [
  { label: '[>]  Submit Diary Entry',  sublabel: 'Select internship, load data file, set skills' },
  { label: '[~]  Get Stats',           sublabel: 'View diary statistics for an internship' },
  { label: '[@]  Configure',           sublabel: 'API base URL, credentials' },
  { label: '[x]  Quit' },
];

export function MainMenuScreen({ email, notification, onSelect }: Props) {
  const [cursor, setCursor] = useState(0);

  useInput((input, key) => {
    if (key.upArrow || input === 'k') {
      setCursor(c => Math.max(0, c - 1));
    } else if (key.downArrow || input === 'j') {
      setCursor(c => Math.min(MENU.length - 1, c + 1));
    } else if (key.return || input === ' ') {
      onSelect(cursor);
    } else if (input === 'q' || key.escape) {
      process.exit(0);
    }
  });

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />
      {notification && <NotificationBanner message={notification.message} isError={notification.isError} />}

      <Label>MAIN MENU</Label>
      <Muted>{`Logged in as ${email}`}</Muted>
      <Box height={1} />

      <Box flexDirection="column">
        {MENU.map((item, i) => (
          <MenuItem key={i} label={item.label} sublabel={item.sublabel} selected={cursor === i} />
        ))}
      </Box>

      <KeyHints hints={[
        { key: '↑↓ / j k', desc: 'navigate' },
        { key: 'Enter', desc: 'select' },
        { key: 'q / Esc', desc: 'quit' },
      ]} />
    </Box>
  );
}

