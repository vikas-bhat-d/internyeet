import React, { useEffect, useState, useRef } from 'react';
import { Box, Text, useInput } from '../ink-compat.js';
import type { Internship } from '../types.js';
import { Logo, Label, Muted, ErrorText, KeyHints, Spinner, MenuItem } from '../components.js';

interface Props {
  onFetch: () => Promise<Internship[]>;
  onSelect: (internship: Internship) => void;
  onBack: () => void;
}

export function InternshipSelectScreen({ onFetch, onSelect, onBack }: Props) {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [cursor, setCursor] = useState(0);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    onFetch()
      .then(data => { setInternships(data); setLoading(false); })
      .catch(e => { setErr(String(e)); setLoading(false); });
  }, []);

  useInput((input, key) => {
    if (loading) return;
    if (key.escape) { onBack(); return; }
    if (input === 'r' && err) {
      setErr(''); setLoading(true); fetched.current = false;
      onFetch()
        .then(data => { setInternships(data); setLoading(false); })
        .catch(e => { setErr(String(e)); setLoading(false); });
      return;
    }
    if (key.upArrow || input === 'k') setCursor(c => Math.max(0, c - 1));
    else if (key.downArrow || input === 'j') setCursor(c => Math.min(internships.length - 1, c + 1));
    else if (key.return) {
      if (internships[cursor]) onSelect(internships[cursor]!);
    }
  });

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />
      <Label>SELECT INTERNSHIP</Label>
      <Box height={1} />

      {loading ? (
        <Spinner label="Fetching your internships…" />
      ) : err ? (
        <>
          <ErrorText>{err}</ErrorText>
          <KeyHints hints={[{ key: 'r', desc: 'retry' }, { key: 'Esc', desc: 'back' }]} />
        </>
      ) : internships.length === 0 ? (
        <>
          <Text color="yellow">No active internships found (status=6).</Text>
          <KeyHints hints={[{ key: 'Esc', desc: 'back' }]} />
        </>
      ) : (
        <>
          <Muted>Choose the internship to submit entries for:</Muted>
          <Box height={1} />
          <Box flexDirection="column">
            {internships.map((item, i) => (
              <MenuItem key={item.id} label={item.title} sublabel={`${item.company}  ·  ID: ${item.id}`} selected={cursor === i} />
            ))}
          </Box>
          <KeyHints hints={[
            { key: '↑↓', desc: 'navigate' },
            { key: 'Enter', desc: 'select' },
            { key: 'Esc', desc: 'back' },
          ]} />
        </>
      )}
    </Box>
  );
}


