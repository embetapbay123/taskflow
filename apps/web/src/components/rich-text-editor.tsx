"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  editable?: boolean;
};

export function RichTextEditor({ value, onChange, placeholder = "", minHeight = 120, editable = true }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder })
    ],
    content: value,
    editable,
    onUpdate: ({ editor }) => onChange(editor.getHTML())
  });

  if (!editor) return null;

  return (
    <div className="rich-text-editor" style={{ minHeight }}>
      <div className="rte-toolbar" style={{ display: "flex", gap: 4, marginBottom: 8, flexWrap: "wrap" }}>
        <button
          type="button"
          className={editor.isActive("bold") ? "ghost-button active" : "ghost-button"}
          onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleBold().run(); }}
          style={{ fontSize: 12, padding: "4px 8px" }}
        >
          Bold
        </button>
        <button
          type="button"
          className={editor.isActive("italic") ? "ghost-button active" : "ghost-button"}
          onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }}
          style={{ fontSize: 12, padding: "4px 8px" }}
        >
          Italic
        </button>
        <button
          type="button"
          className={editor.isActive("bulletList") ? "ghost-button active" : "ghost-button"}
          onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleBulletList().run(); }}
          style={{ fontSize: 12, padding: "4px 8px" }}
        >
          BulletList
        </button>
        <button
          type="button"
          className={editor.isActive("orderedList") ? "ghost-button active" : "ghost-button"}
          onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleOrderedList().run(); }}
          style={{ fontSize: 12, padding: "4px 8px" }}
        >
          OrderedList
        </button>
        <button
          type="button"
          className={editor.isActive("code") ? "ghost-button active" : "ghost-button"}
          onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleCode().run(); }}
          style={{ fontSize: 12, padding: "4px 8px" }}
        >
          Code
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
