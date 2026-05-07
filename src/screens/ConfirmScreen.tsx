import React, { useState } from 'react';
import { Box, Text, useInput } from '../ink-compat.js';
import type { DiaryEntry, Skill } from '../types.js';
import { Logo, Label, Muted, KeyHints, SuccessText, ErrorText } from '../components.js';

interface Props {
  internshipTitle: string;
  dataPath: string;
  entries: DiaryEntry[];
  skills: Skill[];
  onConfirm: () => void;
  onBack: () => void;
}

export function ConfirmScreen({
  internshipTitle,
  dataPath,
  entries,
  skills,
  onConfirm,
  onBack,
}: Props) {
  const [confirmState, setConfirmState] = useState<'ask' | 'confirmed'>('ask');

  useInput((input, key) => {
    if (confirmState === 'ask') {
      if (input === 'y' || input === 'Y') {
        setConfirmState('confirmed');
        setTimeout(() => onConfirm(), 500);
      } else if (input === 'n' || input === 'N' || key.escape) {
        onBack();
      }
    }
  });

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      <Logo />
      <Label>CONFIRM SUBMISSION</Label>
      <Muted>Review your diary entry details before submitting</Muted>
      <Box height={1} />

      {confirmState === 'ask' && (
        <>
          <Box flexDirection="column" gap={0}>
            <Box gap={2}>
              <Text color="gray">{'Internship    :'}</Text>
              <Text color="cyan" bold>{internshipTitle}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">{'Data file     :'}</Text>
              <Text color="cyan">{dataPath}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">{'Entries       :'}</Text>
              <Text color="white" bold>{entries.length}</Text>
            </Box>
            <Box gap={2}>
              <Text color="gray">{'Date range    :'}</Text>
              <Text color="white">
                {entries.length > 0
                  ? `${entries[0]!.date} → ${entries[entries.length - 1]!.date}`
                  : 'N/A'}
              </Text>
            </Box>

            <Box height={1} />

            <Box gap={2}>
              <Text color="gray">{'Skills        :'}</Text>
              <Text color="green">{skills.length} selected</Text>
            </Box>

            {skills.length > 0 && (
              <Box flexDirection="column" paddingLeft={2}>
                {skills.slice(0, 5).map((s, i) => (
                  <Text key={s.id} color="green">
                    {i + 1}. {s.name}
                  </Text>
                ))}
                {skills.length > 5 && (
                  <Text color="gray">{`... and ${skills.length - 5} more`}</Text>
                )}
              </Box>
            )}
          </Box>

          <Box height={1} />

          <Text color="yellow" bold>{'Proceed with submission?'}</Text>
          <KeyHints hints={[
            { key: 'y', desc: 'confirm submission' },
            { key: 'n / Esc', desc: 'go back' },
          ]} />
        </>
      )}

      {confirmState === 'confirmed' && (
        <>
          <SuccessText>{'Submission confirmed! Processing...'}</SuccessText>
        </>
      )}
    </Box>
  );
}
