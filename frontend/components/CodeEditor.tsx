'use client';

import Editor, { loader } from '@monaco-editor/react';
import { useTheme } from 'next-themes';

if (typeof window !== 'undefined') loader.config({ paths: { vs: window.location.origin + '/monaco/vs' } });

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function CodeEditor({ value, onChange }: Props) {
  const { resolvedTheme } = useTheme();

  return (
    <Editor
      height="100%"
      language="java"
      value={value}
      theme={resolvedTheme === 'dark' ? 'vs-dark' : 'light'}
      onChange={(v) => onChange(v ?? '')}
      options={{
        ariaLabel: 'Java solution',
        fontSize: 14,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        lineNumbers: 'on',
        tabSize: 4,
        insertSpaces: true,
        automaticLayout: true,
        padding: { top: 12, bottom: 12 },
      }}
    />
  );
}
