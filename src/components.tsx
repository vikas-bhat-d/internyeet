import React from 'react';
import { Box, Text } from './ink-compat.js';

// ── Logo / Header ─────────────────────────────────────────────────────────────

export function Logo() {
  return (
    <Box flexDirection="column" marginBottom={1}>
      <Text color="cyan">  {'██╗███╗   ██╗████████╗███████╗██████╗ ███╗   ██╗██╗   ██╗███████╗███████╗████████╗'}</Text>
      <Text color="cyan">  {'██║████╗  ██║╚══██╔══╝██╔════╝██╔══██╗████╗  ██║╚██╗ ██╔╝██╔════╝██╔════╝╚══██╔══╝'}</Text>
      <Text color="cyan">  {'██║██╔██╗ ██║   ██║   █████╗  ██████╔╝██╔██╗ ██║ ╚████╔╝ █████╗  █████╗     ██║   '}</Text>
      <Text color="cyan">  {'██║██║╚██╗██║   ██║   ██╔══╝  ██╔══██╗██║╚██╗██║  ╚██╔╝  ██╔══╝  ██╔══╝     ██║   '}</Text>
      <Text color="cyan">  {'██║██║ ╚████║   ██║   ███████╗██║  ██║██║ ╚████║   ██║   ███████╗███████╗   ██║   '}</Text>
      <Text color="cyan">  {'╚═╝╚═╝  ╚═══╝   ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝  ╚═══╝   ╚═╝   ╚══════╝╚══════╝   ╚═╝   '}</Text>
      <Text color="yellow">  {'yeet your diary entries, king'}</Text>
    </Box>
  );
}

// ── Divider ───────────────────────────────────────────────────────────────────

export function Divider({ width = 60 }: { width?: number }) {
  return <Text color="gray">{'─'.repeat(width)}</Text>;
}

// ── Section label ─────────────────────────────────────────────────────────────

export function Label({ children }: { children: React.ReactNode }) {
  return (
    <Text color="cyan" bold>
      {children}
    </Text>
  );
}

// ── Muted text ────────────────────────────────────────────────────────────────

export function Muted({ children }: { children: React.ReactNode }) {
  return <Text color="gray">{children}</Text>;
}

// ── Error text ────────────────────────────────────────────────────────────────

export function ErrorText({ children }: { children: React.ReactNode }) {
  return <Text color="red">{`[!] ${children}`}</Text>;
}

// ── Success text ──────────────────────────────────────────────────────────────

export function SuccessText({ children }: { children: React.ReactNode }) {
  return <Text color="green">{children}</Text>;
}

// ── Key hint row ──────────────────────────────────────────────────────────────

interface KeyHint {
  key: string;
  desc: string;
}

export function KeyHints({ hints }: { hints: KeyHint[] }) {
  return (
    <Box marginTop={1} gap={3} flexWrap="wrap">
      {hints.map(({ key, desc }) => (
        <Box key={key} gap={1}>
          <Text color="yellow" bold>{`[${key}]`}</Text>
          <Text color="gray">{desc}</Text>
        </Box>
      ))}
    </Box>
  );
}

// ── Spinner / Loader text ─────────────────────────────────────────────────────

const SPINNER_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

export function useSpinner(): string {
  const [frame, setFrame] = React.useState(0);
  React.useEffect(() => {
    const t = setInterval(() => setFrame(f => (f + 1) % SPINNER_FRAMES.length), 80);
    return () => clearInterval(t);
  }, []);
  return SPINNER_FRAMES[frame]!;
}

export function Spinner({ label }: { label: string }) {
  const frame = useSpinner();
  return (
    <Text color="yellow">
      {frame} {label}
    </Text>
  );
}

// ── Progress bar ──────────────────────────────────────────────────────────────

export function ProgressBar({ done, total, width = 40 }: { done: number; total: number; width?: number }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const filled = Math.round((done / total) * width);
  const bar = '█'.repeat(filled) + '░'.repeat(width - filled);
  return (
    <Box gap={1}>
      <Text color="cyan">[{bar}]</Text>
      <Text color="white" bold>
        {pct}%
      </Text>
      <Text color="gray">
        ({done}/{total})
      </Text>
    </Box>
  );
}

// ── Menu item ─────────────────────────────────────────────────────────────────

export function MenuItem({
  label,
  sublabel,
  selected,
}: {
  label: string;
  sublabel?: string;
  selected: boolean;
}) {
  return (
    <Box gap={1}>
      <Text color={selected ? 'cyan' : 'gray'}>{selected ? '▶' : ' '}</Text>
      <Text color={selected ? 'white' : 'gray'} bold={selected}>
        {label}
      </Text>
      {sublabel ? <Text color="gray">{sublabel}</Text> : null}
    </Box>
  );
}

// ── Input row (plain line prompt style) ──────────────────────────────────────

export function InputPrompt({ label, value }: { label: string; value: string }) {
  return (
    <Box flexDirection="column" gap={0}>
      <Text color="cyan" bold>
        {label}
      </Text>
      <Box gap={0}>
        <Text color="yellow">{`> `}</Text>
        <Text color="white">{value}</Text>
        <Text color="white" inverse>
          {' '}
        </Text>
      </Box>
    </Box>
  );
}

// ── Notification banner ───────────────────────────────────────────────────────

export function NotificationBanner({ message, isError }: { message: string; isError: boolean }) {
  if (!message) return null;
  return (
    <Box marginBottom={1} paddingX={1}>
      <Text color={isError ? 'red' : 'green'}>{isError ? `⚠ ${message}` : `✓ ${message}`}</Text>
    </Box>
  );
}


