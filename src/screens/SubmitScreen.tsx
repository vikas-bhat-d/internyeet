import React, { useEffect, useState, useRef } from 'react';
import { Box, Text, useInput, TextInput } from '../ink-compat.js';
import fs from 'fs';
import type { DiaryEntry, Skill } from '../types.js';
import type { ApiClient } from '../api.js';
import { Logo, Label, Muted, ErrorText, KeyHints, ProgressBar, SuccessText } from '../components.js';

interface LogLine {
  text: string;
  isError: boolean;
}

interface Props {
  client: ApiClient;
  internshipId: number;
  internshipTitle: string;
  entries: DiaryEntry[];
  skillIds: string[];
  skillNames: string[];
  onDone: () => void;
}

export function SubmitScreen({ client, internshipId, internshipTitle, entries, skillIds, skillNames, onDone }: Props) {
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [done, setDone] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saveChoice, setSaveChoice] = useState<'none' | 'ask' | 'txt' | 'json'>('none');
  const [savePath, setSavePath] = useState('');
  const running = useRef(false);

  const total = entries.length;

  useEffect(() => {
    if (running.current) return;
    running.current = true;

    client.submitEntries(internshipId, entries, skillIds, (doneSoFar, _total, date, updated, err) => {
      setLogs(prev => {
        const line: LogLine = err
          ? { text: `✗  FAILED  ${date}: ${err}`, isError: true }
          : { text: `✓  ${updated ? 'Updated' : 'Created'}  ${date}`, isError: false };
        return [...prev, line];
      });
      setDone(doneSoFar);
      if (doneSoFar === _total) {
        setFinished(true);
        setSaveChoice('ask');
      }
    });
  }, []);

  useInput((input, key) => {
    if (!finished) return;
    if (saveChoice === 'ask') {
      if (input === 't' || input === 'T') setSaveChoice('txt');
      else if (input === 'j' || input === 'J') setSaveChoice('json');
      else if (input === 'n' || key.escape || key.return) onDone();
    }
  });

  const MAX_VISIBLE = 15;
  const visibleLogs = logs.slice(-MAX_VISIBLE);

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />
      <Label>SUBMITTING ENTRIES</Label>
      <Muted>{`Internship: ${internshipTitle}`}</Muted>
      <Muted>{`Skills: ${skillNames.join(', ') || 'none'}`}</Muted>
      <Box height={1} />

      <ProgressBar done={done} total={total} width={44} />
      <Box height={1} />

      <Box flexDirection="column">
        {visibleLogs.map((l, i) => (
          <Text key={i} color={l.isError ? 'red' : 'green'}>{l.text}</Text>
        ))}
      </Box>

      {finished && (
        <>
          <Box height={1} />
          <SuccessText>All {total} entries processed!</SuccessText>
          <Box height={1} />

          {saveChoice === 'ask' && (
            <>
              <Text color="cyan" bold>Save results?</Text>
              <KeyHints hints={[
                { key: 't', desc: 'save as .txt' },
                { key: 'j', desc: 'save as .json' },
                { key: 'n / Enter', desc: 'skip & return to menu' },
              ]} />
            </>
          )}

          {(saveChoice === 'txt' || saveChoice === 'json') && (
            <Box flexDirection="column">
              <Text color="cyan">Output file path (leave blank for default):</Text>
              <Box gap={0}>
                <Text color="yellow">{`> `}</Text>
                <TextInput
                  value={savePath}
                  onChange={setSavePath}
                  onSubmit={() => {
                    try {
                      const content = saveChoice === 'json'
                        ? JSON.stringify(logs.map(l => l.text), null, 2)
                        : logs.map(l => l.text).join('\n');
                      const p = savePath.trim() || `vtu-diary-results.${saveChoice === 'json' ? 'json' : 'txt'}`;
                      fs.writeFileSync(p, content, 'utf-8');
                    } catch {}
                    onDone();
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



