import React, { useEffect, useState, useRef } from 'react';
import { Box, Text, useInput, TextInput } from '../ink-compat.js';
import type { Skill } from '../types.js';
import { Logo, Label, Muted, ErrorText, KeyHints, Spinner } from '../components.js';

interface Props {
  onFetch: () => Promise<Skill[]>;
  preSelectedIds?: number[];
  onConfirm: (skills: Skill[]) => void;
  onBack: () => void;
}

const LIST_HEIGHT = 12;

export function SkillsScreen({ onFetch, preSelectedIds = [], onConfirm, onBack }: Props) {
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [filtered, setFiltered] = useState<Skill[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set(preSelectedIds));
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [confirmErr, setConfirmErr] = useState('');
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    onFetch()
      .then(data => {
        setAllSkills(data);
        setFiltered(data);
        setLoading(false);
      })
      .catch(e => { setErr(String(e)); setLoading(false); });
  }, []);

  useEffect(() => {
    const q = query.toLowerCase().trim();
    const f = q ? allSkills.filter(s => s.name.toLowerCase().includes(q)) : allSkills;
    setFiltered(f);
    setCursor(0);
    setScrollOffset(0);
  }, [query, allSkills]);

  useInput((input, key) => {
    if (loading) return;
    if (key.escape) { onBack(); return; }
    if (key.upArrow || (key.ctrl && input === 'p')) {
      const next = Math.max(0, cursor - 1);
      setCursor(next);
      if (next < scrollOffset) setScrollOffset(next);
    } else if (key.downArrow || (key.ctrl && input === 'n')) {
      const next = Math.min(filtered.length - 1, cursor + 1);
      setCursor(next);
      if (next >= scrollOffset + LIST_HEIGHT) setScrollOffset(next - LIST_HEIGHT + 1);
    } else if (input === ' ') {
      // toggle current
      if (filtered[cursor]) {
        const id = filtered[cursor]!.id;
        setSelected(prev => {
          const s = new Set(prev);
          s.has(id) ? s.delete(id) : s.add(id);
          return s;
        });
      }
    } else if (key.return) {
      const chosenSkills = allSkills.filter(s => selected.has(s.id));
      if (chosenSkills.length === 0) {
        setConfirmErr('Select at least one skill before proceeding.');
        return;
      }
      setConfirmErr('');
      onConfirm(chosenSkills);
    }
  });

  const visibleStart = scrollOffset;
  const visibleEnd = Math.min(scrollOffset + LIST_HEIGHT, filtered.length);
  const visibleItems = filtered.slice(visibleStart, visibleEnd);

  const selectedNames = allSkills.filter(s => selected.has(s.id)).map(s => s.name);

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />
      <Label>SELECT SKILLS</Label>
      <Muted>Search and toggle skills to attach to all diary entries</Muted>
      <Box height={1} />

      {loading ? (
        <Spinner label="Fetching skills from API…" />
      ) : err ? (
        <ErrorText>{err}</ErrorText>
      ) : (
        <>
          {/* Search */}
          <Box flexDirection="column">
            <Text color="cyan">Search</Text>
            <Box gap={0}>
              <Text color="yellow">{`> `}</Text>
              <TextInput value={query} onChange={setQuery} onSubmit={() => {}} />
            </Box>
          </Box>

          <Box height={1} />

          {/* Skill list */}
          <Box flexDirection="column">
            {visibleItems.map((skill, vi) => {
              const realIdx = visibleStart + vi;
              const isSelected = selected.has(skill.id);
              const isCursor = realIdx === cursor;
              return (
                <Box key={skill.id} gap={1}>
                  <Text color={isCursor ? 'cyan' : 'gray'}>{isCursor ? '▶ ' : '  '}</Text>
                  <Text color={isSelected ? 'green' : 'gray'}>{isSelected ? '● ' : '○ '}</Text>
                  <Text color={isCursor ? 'white' : 'gray'} bold={isCursor}>{skill.name}</Text>
                </Box>
              );
            })}
          </Box>

          {filtered.length > LIST_HEIGHT && (
            <Muted>{`  (${visibleStart + 1}–${visibleEnd} of ${filtered.length})`}</Muted>
          )}

          <Box height={1} />

          {selectedNames.length > 0 ? (
            <Box flexDirection="column">
              <Text color="cyan" bold>Selected ({selectedNames.length}):</Text>
              <Text color="green">{selectedNames.join(', ')}</Text>
            </Box>
          ) : (
            <Muted>No skills selected</Muted>
          )}

          {confirmErr !== '' ? <ErrorText>{confirmErr}</ErrorText> : null}

          <KeyHints hints={[
            { key: '↑↓', desc: 'navigate' },
            { key: 'Space', desc: 'toggle' },
            { key: 'Enter', desc: 'confirm' },
            { key: 'Esc', desc: 'back' },
          ]} />
        </>
      )}
    </Box>
  );
}



