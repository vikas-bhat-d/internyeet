import React, { useState } from 'react';
import { Box, Text, useInput } from '../ink-compat.js';
import { Logo, Label, Muted, KeyHints, MenuItem, NotificationBanner } from '../components.js';

interface MenuEntry {
  label: string;
  sublabel?: string;
}

interface Props {
  email: string;
  internshipTitle?: string;
  dataPath?: string;
  selectedSkills?: string[];
  notification?: { message: string; isError: boolean };
  onSelect: (index: number) => void;
}

const buildMenu = (email: string, internshipTitle?: string, dataPath?: string, selectedSkills?: string[]): MenuEntry[] => [
  { label: '[>]  Submit Diary Entries', sublabel: 'Process JSON and send to API' },
  { label: '[*]  Select Internship', sublabel: 'Current: ' + (internshipTitle || 'not selected') },
  { label: '[+]  Manage Skills', sublabel: selectedSkills?.length ? `${selectedSkills.length} selected` : 'none selected' },
  { label: '[~]  Set Data File', sublabel: dataPath || 'not set' },
  { label: '[@]  Configure', sublabel: 'API base URL, credentials' },
  { label: '[x]  Quit' },
];

export function MainMenuScreen({ email, internshipTitle, dataPath, selectedSkills, notification, onSelect }: Props) {
  const menu = buildMenu(email, internshipTitle, dataPath, selectedSkills);
  const [cursor, setCursor] = useState(0);

  useInput((input, key) => {
    if (key.upArrow || input === 'k') {
      setCursor(c => Math.max(0, c - 1));
    } else if (key.downArrow || input === 'j') {
      setCursor(c => Math.min(menu.length - 1, c + 1));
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
      <Muted>Logged in as {email}</Muted>
      <Box height={1} />

      <Box flexDirection="column">
        {menu.map((item, i) => (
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


