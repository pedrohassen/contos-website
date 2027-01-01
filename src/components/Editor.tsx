import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { texts } from '../content/texts'

const t = texts.admin.editor

type Props = {
  initial: string
  onChange: (html: string) => void
}

// Só o que o site mostra. Ao colar do Word, fontes, cores e tamanhos caem
// porque o editor não os conhece.
export function Editor({ initial, onChange }: Props) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        bulletList: false,
        orderedList: false,
        listItem: false,
        listKeymap: false,
        code: false,
        codeBlock: false,
        link: false,
        strike: false,
        underline: false,
      }),
    ],
    content: initial,
    editorProps: {
      attributes: {
        class: 'story-text editor-area',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': t.text,
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  })

  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive('bold') ?? false,
      italic: editor?.isActive('italic') ?? false,
      heading: editor?.isActive('heading') ?? false,
      quote: editor?.isActive('blockquote') ?? false,
    }),
  })

  const chain = () => editor!.chain().focus()
  const tools = [
    [t.bold, () => chain().toggleBold().run(), active?.bold],
    [t.italic, () => chain().toggleItalic().run(), active?.italic],
    [
      t.heading,
      () => chain().toggleHeading({ level: 2 }).run(),
      active?.heading,
    ],
    [t.separator, () => chain().setHorizontalRule().run(), undefined],
    [t.quote, () => chain().toggleBlockquote().run(), active?.quote],
    [t.undo, () => chain().undo().run(), undefined],
    [t.redo, () => chain().redo().run(), undefined],
  ] as const

  return (
    <div className="editor-box border border-[#8a8a8a] bg-band">
      <div
        role="toolbar"
        aria-label={t.toolbar}
        className="sticky top-0 z-10 flex flex-wrap gap-2 border-b border-[#8a8a8a] bg-surface p-2"
      >
        {tools.map(([label, run, pressed]) => (
          <button
            key={label}
            type="button"
            disabled={!editor}
            aria-pressed={pressed}
            onClick={run}
            className="cursor-pointer border border-[#8a8a8a] px-3 py-2 text-sm aria-pressed:border-accent aria-pressed:bg-accent-strong"
          >
            {label}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
