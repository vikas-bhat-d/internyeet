import React, { useEffect, useState, useRef } from 'react';
import { Box, Text, useInput, TextInput } from '../ink-compat.js';
import fs from 'fs';
import type { DiaryEntry } from '../types.js';
import { Logo, Label, Muted, KeyHints, ProgressBar, SuccessText } from '../components.js';

interface Props {
  entries: DiaryEntry[];
  internshipTitle: string;
  skillNames: string[];
  onBack: () => void;
}

interface Stats {
  total: number;
  dateRange: string;
  totalHours: number;
  avgHours: number;
  avgMood: number;
  withBlockers: number;
  withLinks: number;
}

function computeStats(entries: DiaryEntry[]): Stats {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const total = entries.length;
  const totalHours = entries.reduce((s, e) => s + (e.hours ?? 8), 0);
  const totalMood = entries.reduce((s, e) => s + (e.mood_slider ?? 3), 0);
  const withBlockers = entries.filter(e => e.blockers && e.blockers.trim()).length;
  const withLinks = entries.filter(e => e.links && e.links.trim()).length;
  return {
    total,
    dateRange: total ? `${sorted[0]!.date} → ${sorted[total - 1]!.date}` : 'N/A',
    totalHours,
    avgHours: total ? Math.round((totalHours / total) * 10) / 10 : 0,
    avgMood: total ? Math.round((totalMood / total) * 10) / 10 : 0,
    withBlockers,
    withLinks,
  };
}

export function StatsScreen({ entries, internshipTitle, skillNames, onBack }: Props) {
  const [progress, setProgress] = useState(0);
  const [statsReady, setStatsReady] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [saveState, setSaveState] = useState<'none' | 'ask' | 'txt' | 'json'>('none');
  const [savePath, setSavePath] = useState('');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let p = 0;
    timerRef.current = setInterval(() => {
      p += Math.floor(Math.random() * 12) + 4;
      if (p >= 100) {
        p = 100;
        clearInterval(timerRef.current!);
        setStats(computeStats(entries));
        setStatsReady(true);
        setSaveState('ask');
      }
      setProgress(p);
    }, 60);
    return () => clearInterval(timerRef.current!);
  }, []);

  useInput((input, key) => {
    if (!statsReady) return;
    if (saveState === 'ask') {
      if (input === 't' || input === 'T') setSaveState('txt');
      else if (input === 'j' || input === 'J') setSaveState('json');
      else if (input === 'n' || key.escape || key.return) onBack();
    }
  });

  const buildOutput = (s: Stats): string => {
    return [
      '=== VTU Diary Stats ===',
      `Internship : ${internshipTitle}`,
      `Skills     : ${skillNames.join(', ') || 'none'}`,
      '',
      `Total entries  : ${s.total}`,
      `Date range     : ${s.dateRange}`,
      `Total hours    : ${s.totalHours}`,
      `Avg hours/day  : ${s.avgHours}`,
      `Avg mood       : ${s.avgMood} / 5`,
      `With blockers  : ${s.withBlockers}`,
      `With links     : ${s.withLinks}`,
    ].join('\n');
  };

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />
      <Label>DIARY STATS</Label>
      <Muted>Internship: {internshipTitle}</Muted>
      <Box height={1} />

      {!statsReady && (
        <>
          <Text color="cyan">Analyzing {entries.length} entries…</Text>
          <ProgressBar done={progress} total={100} width={44} />
        </>
      )}

      {statsReady && stats && (
        <>
          <Box flexDirection="column" gap={0}>
            <Box gap={2}>
              <Text color="gray">Total entries :</Text>
              <Text color="white" bold>{stats.total}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">Date range    :</Text>
              <Text color="white" bold>{stats.dateRange}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">Total hours   :</Text>
              <Text color="white" bold>{stats.totalHours}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">Avg hrs / day :</Text>
              <Text color="white" bold>{stats.avgHours}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">Avg mood      :</Text>
              <Text color="white" bold>{stats.avgMood} / 5</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">With blockers :</Text>
              <Text color="white" bold>{stats.withBlockers}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">With links    :</Text>
              <Text color="white" bold>{stats.withLinks}</Text>
            </Box>
          </Box>

          <Box height={1} />

          {saveState === 'ask' && (
            <>
              <Text color="cyan" bold>Save stats to file?</Text>
              <KeyHints hints={[
                { key: 't', desc: 'save as .txt' },
                { key: 'j', desc: 'save as .json' },
                { key: 'n / Enter', desc: 'back to menu' },
              ]} />
            </>
          )}

          {(saveState === 'txt' || saveState === 'json') && (
            <Box flexDirection="column">
              <Text color="cyan">Output file path (blank = default):</Text>
              <Box gap={0}>
                <Text color="yellow">{`> `}</Text>
                <TextInput
                  value={savePath}
                  onChange={setSavePath}
                  onSubmit={() => {
                    const p = savePath.trim() || `vtu-stats.${saveState === 'json' ? 'json' : 'txt'}`;
                    const content = saveState === 'json'
                      ? JSON.stringify({ internship: internshipTitle, skills: skillNames, ...stats }, null, 2)
                      : buildOutput(stats);
                    try { fs.writeFileSync(p, content, 'utf-8'); } catch {}
                    onBack();
                  }}
                />
              </Box>
              <Muted>Press Enter to save</Muted>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}



