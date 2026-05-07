import React, { useEffect, useState, useRef } from 'react';
import { Box, Text, useInput } from '../ink-compat.js';
import fs from 'fs';
import type { DiaryEntry } from '../types.js';
import type { ApiClient } from '../api.js';
import { Logo, Label, Muted, ErrorText, KeyHints, ProgressBar, SuccessText } from '../components.js';

interface Props {
  client: ApiClient;
  internshipId: number;
  internshipTitle: string;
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
  missingDates: string[];
}

function computeStats(entries: DiaryEntry[]): Stats {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const total = entries.length;
  const totalHours = entries.reduce((s, e) => s + (e.hours ?? 8), 0);
  const totalMood = entries.reduce((s, e) => s + (e.mood_slider ?? 3), 0);
  const withBlockers = entries.filter(e => e.blockers && e.blockers.trim()).length;
  const withLinks = entries.filter(e => e.links && e.links.trim()).length;

  const missingDates: string[] = [];
  if (total > 1) {
    const entrySet = new Set(entries.map(e => e.date));
    const cur = new Date(sorted[0]!.date + 'T00:00:00');
    const end = new Date(sorted[total - 1]!.date + 'T00:00:00');
    while (cur <= end) {
      const day = cur.getDay();
      if (day !== 0 && day !== 6) {
        const iso = cur.toISOString().slice(0, 10);
        if (!entrySet.has(iso)) missingDates.push(iso);
      }
      cur.setDate(cur.getDate() + 1);
    }
  }

  return {
    total,
    dateRange: total ? `${sorted[0]!.date} -> ${sorted[total - 1]!.date}` : 'N/A',
    totalHours,
    avgHours: total ? Math.round((totalHours / total) * 10) / 10 : 0,
    avgMood: total ? Math.round((totalMood / total) * 10) / 10 : 0,
    withBlockers,
    withLinks,
    missingDates,
  };
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function fmtDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return `${iso}  ${DAYS[d.getDay()]}`;
}

export function StatsScreen({ client, internshipId, internshipTitle, onBack }: Props) {
  const [progress, setProgress] = useState(0);
  const [statsReady, setStatsReady] = useState(false);
  const [fetchErr, setFetchErr] = useState('');
  const [stats, setStats] = useState<Stats | null>(null);
  const [allEntries, setAllEntries] = useState<DiaryEntry[]>([]);
  const [saveState, setSaveState] = useState<'ask' | 'saved'>('ask');
  const [saveMsg, setSaveMsg] = useState('');
  const fetching = useRef(false);

  useEffect(() => {
    if (fetching.current) return;
    fetching.current = true;

    let p = 0;
    const timer = setInterval(() => {
      p = Math.min(p + Math.floor(Math.random() * 8) + 3, 88);
      setProgress(p);
    }, 120);

    client.fetchDiaryEntries(internshipId)
      .then(entries => {
        clearInterval(timer);
        setProgress(100);
        setAllEntries(entries);
        setStats(computeStats(entries));
        setStatsReady(true);
      })
      .catch(e => {
        clearInterval(timer);
        setFetchErr(String(e));
        setStatsReady(true);
      });

    return () => clearInterval(timer);
  }, []);

  const doSave = (ext: 'txt' | 'json', s: Stats, entries: DiaryEntry[]) => {
    const tag = new Date().toISOString().slice(0, 10);
    const statsFile = `vtu-stats_${tag}.${ext}`;
    const entriesFile = `vtu-entries_${tag}.${ext}`;

    const statsContent = ext === 'json'
      ? JSON.stringify({ internship: internshipTitle, ...s }, null, 2)
      : [
          '=== VTU Diary Stats ===',
          `Internship     : ${internshipTitle}`,
          '',
          `Total entries  : ${s.total}`,
          `Date range     : ${s.dateRange}`,
          `Total hours    : ${s.totalHours}`,
          `Avg hours/day  : ${s.avgHours}`,
          `Avg mood       : ${s.avgMood} / 5`,
          `With blockers  : ${s.withBlockers}`,
          `With links     : ${s.withLinks}`,
          '',
          `Missing weekdays (${s.missingDates.length}):`,
          ...s.missingDates.map(d => `  ${fmtDate(d)}`),
        ].join('\n');

    const sortedEntries = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    const entriesContent = ext === 'json'
      ? JSON.stringify(sortedEntries, null, 2)
      : sortedEntries.map(e => [
          `--- ${e.date} ---`,
          `Description : ${e.description}`,
          `Learnings   : ${e.learnings}`,
          e.blockers ? `Blockers    : ${e.blockers}` : '',
          e.links    ? `Links       : ${e.links}`    : '',
          `Hours       : ${e.hours ?? 8}`,
          `Mood        : ${e.mood_slider ?? 3} / 5`,
        ].filter(Boolean).join('\n')).join('\n\n');

    try {
      fs.writeFileSync(statsFile, statsContent, 'utf-8');
      fs.writeFileSync(entriesFile, entriesContent, 'utf-8');
      setSaveMsg(`Saved: ${statsFile}  +  ${entriesFile}`);
    } catch (err) {
      setSaveMsg(`Save failed: ${String(err)}`);
    }
    setSaveState('saved');
  };

  useInput((input, key) => {
    if (!statsReady) return;
    if (fetchErr !== '') { if (key.escape || key.return) onBack(); return; }
    if (saveState === 'ask') {
      if (input === 't' || input === 'T') doSave('txt', stats!, allEntries);
      else if (input === 'j' || input === 'J') doSave('json', stats!, allEntries);
      else if (input === 'n' || key.escape || key.return) onBack();
    } else if (saveState === 'saved') {
      if (key.escape || key.return) onBack();
    }
  });

  const MISS_SHOW = 8;

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />
      <Label>DIARY STATS</Label>
      <Muted>{`Internship: ${internshipTitle}`}</Muted>
      <Box height={1} />

      {!statsReady && (
        <>
          <Text color="cyan">{`Fetching all diary entries (all pages)...`}</Text>
          <ProgressBar done={progress} total={100} width={44} />
        </>
      )}

      {statsReady && fetchErr !== '' && (
        <>
          <ErrorText>{fetchErr}</ErrorText>
          <KeyHints hints={[{ key: 'Enter / Esc', desc: 'back to menu' }]} />
        </>
      )}

      {statsReady && fetchErr === '' && stats !== null && (
        <>
          <Box flexDirection="column" gap={0}>
            <Box gap={2}>
              <Text color="gray">{'Total entries :'}</Text>
              <Text color="white" bold>{stats.total}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">{'Date range    :'}</Text>
              <Text color="white" bold>{stats.dateRange}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">{'Total hours   :'}</Text>
              <Text color="white" bold>{stats.totalHours}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">{'Avg hrs / day :'}</Text>
              <Text color="white" bold>{stats.avgHours}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">{'Avg mood      :'}</Text>
              <Text color="white" bold>{`${stats.avgMood} / 5`}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">{'With blockers :'}</Text>
              <Text color="white" bold>{stats.withBlockers}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">{'With links    :'}</Text>
              <Text color="white" bold>{stats.withLinks}</Text>
            </Box>
          </Box>

          <Box height={1} />

          {stats.missingDates.length > 0 ? (
            <Box flexDirection="column">
              <Text color="yellow" bold>{`Missing weekdays: ${stats.missingDates.length}`}</Text>
              {stats.missingDates.slice(0, MISS_SHOW).map(d => (
                <Text key={d} color="red">{`  ${fmtDate(d)}`}</Text>
              ))}
              {stats.missingDates.length > MISS_SHOW && (
                <Text color="gray">{`  ... and ${stats.missingDates.length - MISS_SHOW} more (export to see all)`}</Text>
              )}
            </Box>
          ) : (
            <Text color="green">{'No missing weekday entries!'}</Text>
          )}

          <Box height={1} />

          {saveState === 'ask' && (
            <>
              <Text color="cyan" bold>{'Export stats + full entries to files?'}</Text>
              <Muted>{`Files: vtu-stats_DATE.ext  +  vtu-entries_DATE.ext`}</Muted>
              <KeyHints hints={[
                { key: 't', desc: 'export as .txt' },
                { key: 'j', desc: 'export as .json' },
                { key: 'n / Enter', desc: 'back to menu' },
              ]} />
            </>
          )}

          {saveState === 'saved' && (
            <>
              <SuccessText>{saveMsg}</SuccessText>
              <KeyHints hints={[{ key: 'Enter / Esc', desc: 'back to menu' }]} />
            </>
          )}
        </>
      )}
    </Box>
  );
}
