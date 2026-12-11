import DOMPurify from 'dompurify';
import { marked } from 'marked';

interface PostBodyProps {
    html: string;
    className?: string;
}

function renderPostBody(value: string): string {
    const source = value.trim();
    const looksLikeMarkup = /<\/?[a-z][\s\S]*>/i.test(source);
    const html = looksLikeMarkup ? source : (marked.parse(source, { async: false }) as string);

    return DOMPurify.sanitize(html, {
        ADD_TAGS: ['iframe', 'video', 'audio', 'source'],
        ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'loading', 'controls', 'poster', 'download'],
        ADD_DATA_URI_TAGS: ['img', 'video', 'audio', 'source'],
    });
}

export default function PostBody({ html, className = '' }: PostBodyProps) {
    return <div className={`post-content ${className}`} dangerouslySetInnerHTML={{ __html: renderPostBody(html) }} />;
}
