import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import Youtube from '@tiptap/extension-youtube';
import Placeholder from '@tiptap/extension-placeholder';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { useEffect, useRef, useState } from 'react';

type EditorMode = 'rich' | 'markdown' | 'html';

interface RichTextEditorProps {
    name: string;
    initialValue?: string;
    required?: boolean;
    className?: string;
}

const sanitize = (value: string) =>
    DOMPurify.sanitize(value, {
        ADD_TAGS: ['iframe', 'video', 'audio', 'source'],
        ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'loading', 'controls', 'poster', 'download'],
        ADD_DATA_URI_TAGS: ['img', 'video', 'audio', 'source'],
    });

const markdownToHtml = (markdown: string) => marked.parse(markdown, { async: false }) as string;

export function generatedTextToHtml(value: string): string {
    const source = value
        .trim()
        .replace(/^```(?:markdown|md|html)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
    const looksLikeHtml = /<\/?[a-z][\s\S]*>/i.test(source);

    return sanitize(looksLikeHtml ? source : markdownToHtml(source));
}

function htmlToMarkdown(html: string): string {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const convert = (node: Node): string => {
        if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
        if (!(node instanceof HTMLElement)) return Array.from(node.childNodes).map(convert).join('');

        const content = Array.from(node.childNodes).map(convert).join('');
        switch (node.tagName.toLowerCase()) {
            case 'h1':
                return `# ${content.trim()}\n\n`;
            case 'h2':
                return `## ${content.trim()}\n\n`;
            case 'h3':
                return `### ${content.trim()}\n\n`;
            case 'strong':
            case 'b':
                return `**${content}**`;
            case 'em':
            case 'i':
                return `*${content}*`;
            case 'a':
                return `[${content}](${node.getAttribute('href') ?? ''})`;
            case 'li':
                return `- ${content.trim()}\n`;
            case 'p':
            case 'div':
                return `${content.trim()}\n\n`;
            case 'br':
                return '\n';
            case 'img':
                return `![${node.getAttribute('alt') ?? ''}](${node.getAttribute('src') ?? ''})`;
            default:
                return content;
        }
    };
    return convert(doc.body).trim();
}

export function sanitizePostHtml(value: string): string {
    return sanitize(value);
}

export default function RichTextEditor({
    name,
    initialValue = '',
    required = false,
    className = '',
}: RichTextEditorProps) {
    const [mode, setMode] = useState<EditorMode>('rich');
    const [source, setSource] = useState(initialValue);
    const [value, setValue] = useState(() => sanitize(initialValue));
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiMode, setAiMode] = useState(false);
    const [aiGenerating, setAiGenerating] = useState(false);
    const [aiError, setAiError] = useState<string | null>(null);
    const fileInput = useRef<HTMLInputElement>(null);
    const editor = useEditor({
        extensions: [
            StarterKit,
            Link.configure({ openOnClick: false, autolink: true }),
            Image.configure({ allowBase64: true }),
            Table.configure({ resizable: true }),
            TableRow,
            TableHeader,
            TableCell,
            Youtube.configure({ controls: true, nocookie: true }),
            Placeholder.configure({ placeholder: 'Tell your story…' }),
        ],
        content: sanitize(initialValue),
        immediatelyRender: false,
        onUpdate: ({ editor: current }) => {
            const html = sanitize(current.getHTML());
            setValue(html);
        },
    });

    useEffect(() => {
        if (mode === 'markdown') setSource(htmlToMarkdown(value));
        if (mode === 'html') setSource(value);
    }, [mode]);

    function switchMode(nextMode: EditorMode) {
        if (nextMode === mode) return;
        if (nextMode === 'rich') {
            const html = mode === 'markdown' ? markdownToHtml(source) : sanitize(source);
            const clean = sanitize(html);
            editor?.commands.setContent(clean);
            setValue(clean);
        }
        setMode(nextMode);
    }

    function setLink() {
        if (!editor) return;
        const href = window.prompt('URL');
        if (href === null) return;
        if (href.trim() === '') editor.chain().focus().unsetLink().run();
        else editor.chain().focus().setLink({ href: href.trim() }).run();
    }

    function addVideo() {
        const url = window.prompt('YouTube or video URL');
        if (url?.trim())
            editor?.commands.setYoutubeVideo({
                src: url.trim(),
                width: 640,
                height: 360,
            });
    }

    function insertFile(file: File) {
        if (
            !file.type.startsWith('image/') &&
            !file.type.startsWith('video/') &&
            !file.type.startsWith('audio/') &&
            file.type !== 'application/pdf'
        )
            return;
        const reader = new FileReader();
        reader.onload = () => {
            const src = typeof reader.result === 'string' ? reader.result : '';
            if (!src) return;
            if (file.type.startsWith('image/')) editor?.chain().focus().setImage({ src, alt: file.name }).run();
            else if (file.type.startsWith('video/'))
                editor?.commands.insertContent(`<video controls src="${src}"></video>`);
            else if (file.type.startsWith('audio/'))
                editor?.commands.insertContent(`<audio controls src="${src}"></audio>`);
            else editor?.commands.insertContent(`<p><a href="${src}" download="${file.name}">${file.name}</a></p>`);
        };
        reader.readAsDataURL(file);
    }

    async function generateWithAi() {
        const prompt = aiPrompt.trim();
        if (prompt.length < 3) {
            setAiError('Tell the AI what you want to write in at least 3 characters.');
            return;
        }

        setAiGenerating(true);
        setAiError(null);

        try {
            const xsrfCookie = document.cookie
                .split('; ')
                .find((cookie) => cookie.startsWith('XSRF-TOKEN='))
                ?.split('=')
                .slice(1)
                .join('=');
            const response = await fetch('/ai/posts/generate', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...(xsrfCookie ? { 'X-XSRF-TOKEN': decodeURIComponent(xsrfCookie) } : {}),
                },
                body: JSON.stringify({ prompt }),
            });
            const payload = (await response.json()) as { content?: string; message?: string };

            if (!response.ok || !payload.content) {
                throw new Error(payload.message ?? 'The AI could not generate content right now.');
            }

            if (mode !== 'rich' && editor) {
                const currentHtml = mode === 'markdown' ? markdownToHtml(source) : sanitize(source);
                editor.commands.setContent(sanitize(currentHtml));
            }

            const generatedHtml = generatedTextToHtml(payload.content);
            editor?.chain().focus().insertContent(generatedHtml).run();
            if (editor) setValue(sanitize(editor.getHTML()));
            setMode('rich');
            setAiPrompt('');
        } catch (error) {
            setAiError(error instanceof Error ? error.message : 'The AI could not generate content right now.');
        } finally {
            setAiGenerating(false);
        }
    }

    const toolbarButton = (label: string, action: () => void, active = false) => (
        <button type="button" onClick={action} className={`editor-button ${active ? 'editor-button-active' : ''}`}>
            {label}
        </button>
    );

    return (
        <div className={`rich-editor ${className}`}>
            <input type="hidden" name={name} value={value} required={required} />
            <div className="rich-editor-tabs">
                {(['rich', 'markdown', 'html'] as EditorMode[]).map((item) => (
                    <button
                        type="button"
                        key={item}
                        onClick={() => switchMode(item)}
                        className={mode === item ? 'active' : ''}
                    >
                        {item === 'rich' ? 'Visual' : item === 'markdown' ? 'Markdown' : 'HTML'}
                    </button>
                ))}
                <button
                    type="button"
                    onClick={() => {
                        setAiMode((open) => !open);
                        setAiError(null);
                    }}
                    className={`rich-editor-ai-tab ${aiMode ? 'active' : ''}`}
                >
                    ✦ Generate with AI
                </button>
            </div>

            {aiMode && (
                <div className="rich-editor-ai-panel">
                    <label htmlFor={`${name}-ai-prompt`} className="rich-editor-ai-label">
                        What should this post be about?
                    </label>
                    <textarea
                        id={`${name}-ai-prompt`}
                        value={aiPrompt}
                        onChange={(event) => {
                            setAiPrompt(event.target.value);
                            setAiError(null);
                        }}
                        className="rich-editor-ai-prompt"
                        rows={3}
                        maxLength={2000}
                        placeholder="Example: Explain how Rust ownership helps prevent memory bugs, for beginner developers."
                    />
                    <div className="rich-editor-ai-actions">
                        <span className="rich-editor-ai-hint">
                            The generated content will be inserted at the cursor.
                        </span>
                        <button
                            type="button"
                            onClick={() => void generateWithAi()}
                            disabled={aiGenerating || !editor}
                            className="editor-button editor-button-ai"
                        >
                            {aiGenerating ? 'Generating…' : 'Generate content'}
                        </button>
                    </div>
                    {aiError && <p className="rich-editor-ai-error">{aiError}</p>}
                </div>
            )}

            {mode === 'rich' ? (
                <>
                    <div className="rich-editor-toolbar" aria-label="Formatting toolbar">
                        {toolbarButton('B', () => editor?.chain().focus().toggleBold().run(), editor?.isActive('bold'))}
                        {toolbarButton(
                            'I',
                            () => editor?.chain().focus().toggleItalic().run(),
                            editor?.isActive('italic'),
                        )}
                        {toolbarButton('H1', () => editor?.chain().focus().toggleHeading({ level: 1 }).run())}
                        {toolbarButton('H2', () => editor?.chain().focus().toggleHeading({ level: 2 }).run())}
                        {toolbarButton('• List', () => editor?.chain().focus().toggleBulletList().run())}
                        {toolbarButton('1. List', () => editor?.chain().focus().toggleOrderedList().run())}
                        {toolbarButton('Quote', () => editor?.chain().focus().toggleBlockquote().run())}
                        {toolbarButton('Link', setLink)}
                        {toolbarButton('Table', () =>
                            editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
                        )}
                        {toolbarButton('Video', addVideo)}
                        <label className="editor-button cursor-pointer">
                            Attach media
                            <input
                                ref={fileInput}
                                type="file"
                                accept="image/*,video/*,audio/*,application/pdf"
                                hidden
                                onChange={(event) => event.target.files?.[0] && insertFile(event.target.files[0])}
                            />
                        </label>
                    </div>
                    <EditorContent editor={editor} className="rich-editor-content" />
                </>
            ) : (
                <textarea
                    value={source}
                    onChange={(event) => {
                        setSource(event.target.value);
                        const html = mode === 'markdown' ? markdownToHtml(event.target.value) : event.target.value;
                        setValue(sanitize(html));
                    }}
                    className="rich-editor-source"
                    aria-label={`${mode} source editor`}
                    spellCheck={mode === 'markdown'}
                    placeholder={
                        mode === 'markdown' ? '# A heading\n\nWrite Markdown here…' : '<h2>Write HTML here</h2>'
                    }
                />
            )}
            <p className="rich-editor-help">
                Content is stored as sanitized HTML. Markdown and HTML source are converted before saving.
            </p>
        </div>
    );
}
