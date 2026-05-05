import React, { useState } from 'react';
import { Box, Text, useInput, TextInput } from '../ink-compat.js';
import fs from 'fs';
import { Logo, Label, Muted, ErrorText, KeyHints } from '../components.js';
import type { DiaryEntry } from '../types.js';

interface Props {
  currentPath?: string;
  onConfirm: (path: string, entries: DiaryEntry[]) => void;
  onBack: () => void;
}

export function DataPathScreen({ currentPath = '', onConfirm, onBack }: Props) {
  const [path, setPath] = useState(currentPath);
  const [err, setErr] = useState('');

  useInput((_input, key) => {
    if (key.escape) onBack();
  });

  const handleSubmit = () => {
    const p = path.trim();
    if (!p) { setErr('Path is required'); return; }
    if (!fs.existsSync(p)) { setErr(`File not found: ${p}`); return; }
    try {
      const raw = fs.readFileSync(p, 'utf-8');
      const entries = JSON.parse(raw) as DiaryEntry[];
      if (!Array.isArray(entries)) { setErr('JSON must be an array of diary entries'); return; }
      if (entries.length === 0) { setErr('JSON file is empty'); return; }
      setErr('');
      onConfirm(p, entries);
    } catch (e) {
      setErr(`Invalid JSON: ${String(e)}`);
    }
  };

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />
      <Label>SELECT DATA FILE</Label>
      <Muted>Provide the path to your diary entries JSON file</Muted>
      <Box height={1} />

      <Box flexDirection="column">
        <Text color="cyan">JSON File Path</Text>
        <Box gap={0}>
          <Text color="yellow">{`> `}</Text>
          <TextInput value={path} onChange={setPath} onSubmit={handleSubmit} />
        </Box>
      </Box>

      <Box height={1} />
      <Box flexDirection="column">
        <Text color="gray" bold>Expected JSON format:</Text>
        <Text color="gray">{`[`}</Text>
        <Text color="gray">{`  {`}</Text>
        <Text color="gray">{`    "date": "YYYY-MM-DD",`}</Text>
        <Text color="gray">{`    "description": "What I did today…",`}</Text>
        <Text color="gray">{`    "learnings": "What I learned…",`}</Text>
        <Text color="gray">{`    "blockers": "Any blockers…",  // optional`}</Text>
        <Text color="gray">{`    "links": "https://…",         // optional`}</Text>
        <Text color="gray">{`    "hours": 8,                   // optional, default 8`}</Text>
        <Text color="gray">{`    "mood_slider": 3              // optional, 1-5`}</Text>
        <Text color="gray">{`  }`}</Text>
        <Text color="gray">{`]`}</Text>
      </Box>

      <Box height={1} />
      {err ? <ErrorText>{err}</ErrorText> : null}

      <KeyHints hints={[
        { key: 'Enter', desc: 'confirm' },
        { key: 'Esc', desc: 'back' },
      ]} />
    </Box>
  );
}



