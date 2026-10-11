'use client';

import * as React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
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
  Link2,
  Unlink,
  BookOpen,
} from 'lucide-react';

interface TipTapEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

interface BookOption {
  id: number;
  title: string;
  slug: string;
}

export function TipTapEditor({
  value,
  onChange,
}: TipTapEditorProps) {
  const [books, setBooks] = React.useState<BookOption[]>([]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        // Bấm vào link trong lúc soạn thảo không được mở tab mới.
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        protocols: ['http', 'https', 'mailto'],
        HTMLAttributes: { rel: 'noopener noreferrer' },
      }),
    ],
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

  // Danh sách sách để chèn link trỏ về trang sách.
  React.useEffect(() => {
    let alive = true;
    // pageSize tối đa của API công khai là 50 (lớn hơn sẽ bị 400).
    fetch('/api/books?pageSize=50')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive || !d) return;
        const items = Array.isArray(d) ? d : (d.items ?? []);
        setBooks(
          items.map((b: BookOption) => ({ id: b.id, title: b.title, slug: b.slug })),
        );
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const setLink = React.useCallback(() => {
    if (!editor) return;
    const previous = (editor.getAttributes('link').href as string | undefined) ?? '';
    const url = window.prompt(
      'Nhập đường dẫn liên kết (http/https/mailto), để trống rồi OK để bỏ liên kết:',
      previous || 'https://',
    );
    if (url === null) return;
    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
  }, [editor]);

  const unsetLink = React.useCallback(() => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
  }, [editor]);

  // Chèn link tới trang chi tiết sách. Không bôi đen gì thì chèn luôn tên sách làm
  // phần chữ của liên kết; có bôi đen thì bọc đoạn đang chọn.
  const insertBookLink = React.useCallback(
    (slug: string) => {
      if (!editor || !slug) return;
      const href = `/sach/${slug}`;
      const book = books.find((b) => b.slug === slug);
      if (editor.state.selection.empty) {
        editor
          .chain()
          .focus()
          .insertContent({
            type: 'text',
            text: book?.title ?? slug,
            marks: [{ type: 'link', attrs: { href } }],
          })
          .run();
      } else {
        editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
      }
    },
    [editor, books],
  );

  if (!editor) return null;

  const isLink = editor.isActive('link');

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
          onClick={setLink}
          className={`p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
            isLink ? 'bg-[#C4103B] text-white' : 'text-foreground/80'
          }`}
          title="Chèn / sửa liên kết"
        >
          <Link2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={unsetLink}
          disabled={!isLink}
          className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/5 text-foreground/80 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          title="Bỏ liên kết"
        >
          <Unlink className="w-4 h-4" />
        </button>

        {/* Chèn nhanh liên kết tới một cuốn sách đang có */}
        <div className="flex items-center gap-1 pl-1">
          <BookOpen className="w-4 h-4 text-foreground/50 shrink-0" />
          <select
            value=""
            onChange={(e) => insertBookLink(e.target.value)}
            disabled={books.length === 0}
            className="max-w-[190px] px-2 py-1.5 rounded-lg bg-surface border border-border/60 text-xs text-foreground disabled:opacity-50"
            title={
              books.length === 0
                ? 'Chưa có sách nào để liên kết'
                : 'Chèn liên kết tới trang chi tiết của một cuốn sách'
            }
          >
            <option value="">Chèn link sách…</option>
            {books.map((b) => (
              <option key={b.id} value={b.slug}>
                {b.title}
              </option>
            ))}
          </select>
        </div>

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
