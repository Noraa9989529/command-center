'use client';

import { useState, useRef, useEffect } from 'react';

interface BrainDumpInputProps {
  onSubmit: (content: string) => void;
  compact?: boolean;
}

export default function BrainDumpInput({ onSubmit, compact = false }: BrainDumpInputProps) {
  const [content, setContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [content]);

  function handleSubmit() {
    if (!content.trim()) return;
    onSubmit(content.trim());
    setContent('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="rounded-xl">
      <div className={`bg-card border border-edge rounded-xl shadow-sm ${compact ? 'p-3' : 'p-5'}`}>
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Drop an idea, a spark, a half-baked thought..."
          rows={compact ? 2 : 3}
          className={`w-full bg-transparent text-heading placeholder-muted resize-none focus:outline-none ${
            compact ? 'text-sm' : 'text-base'
          }`}
        />
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-edge-soft">
          <span className="text-xs text-muted">\u2318+Enter to save</span>
          <button
            onClick={handleSubmit}
            disabled={!content.trim()}
            className="px-4 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Capture
          </button>
        </div>
      </div>
    </div>
  );
}
