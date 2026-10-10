'use client';

import * as React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  Undo,
  Redo,
} from 'lucide-react';

interface TipTapEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function TipTapEditor({
  value,
  onChange,
}: TipTapEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          'min-h-[220px] p-4 text-sm focus:outline-none prose dark:prose-invert max-w-none',
      },
    },
  });

  React.useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  if (!editor) return null;

  return (
    <div className="rounded-xl border border-border/60 overflow-hidden bg-surface-muted/30">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-border/40 bg-surface">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
            editor.isActive('bold') ? 'bg-[#C4103B] text-white' : 'text-foreground/80'
          }`}
          title="Đậm"
        >
          <Bold className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
            editor.isActive('italic') ? 'bg-[#C4103B] text-white' : 'text-foreground/80'
          }`}
          title="Nghiêng"
        >
          <Italic className="w-4 h-4" />
        </button>

        <div className="w-[1px] h-5 bg-border/60 mx-1" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
            editor.isActive('heading', { level: 2 }) ? 'bg-[#C4103B] text-white' : 'text-foreground/80'
          }`}
          title="Tiêu đề 2 (H2)"
        >
          <Heading2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
            editor.isActive('heading', { level: 3 }) ? 'bg-[#C4103B] text-white' : 'text-foreground/80'
          }`}
          title="Tiêu đề 3 (H3)"
        >
          <Heading3 className="w-4 h-4" />
        </button>

        <div className="w-[1px] h-5 bg-border/60 mx-1" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
            editor.isActive('bulletList') ? 'bg-[#C4103B] text-white' : 'text-foreground/80'
          }`}
          title="Danh sách dấu chấm"
        >
          <List className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
            editor.isActive('orderedList') ? 'bg-[#C4103B] text-white' : 'text-foreground/80'
          }`}
          title="Danh sách số"
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
            editor.isActive('blockquote') ? 'bg-[#C4103B] text-white' : 'text-foreground/80'
          }`}
          title="Trích dẫn"
        >
          <Quote className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 text-foreground/80"
          title="Đường kẻ ngang"
        >
          <Minus className="w-4 h-4" />
        </button>

        <div className="w-[1px] h-5 bg-border/60 mx-1" />

        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 text-foreground/60 disabled:opacity-40"
          title="Hoàn tác"
        >
          <Undo className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 text-foreground/60 disabled:opacity-40"
          title="Làm lại"
        >
          <Redo className="w-4 h-4" />
        </button>
      </div>

      {/* Editor Surface */}
      <EditorContent editor={editor} />
    </div>
  );
}
