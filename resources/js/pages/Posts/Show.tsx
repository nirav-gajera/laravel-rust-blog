import { Link, router } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import { useTheme } from '../../theme';
import type { Post } from '../../types';

interface ShowProps {
    post: Post;
    canEdit: boolean;
}

function readingMinutes(body: string): number {
    const words = body.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
}

export default function Show({ post, canEdit }: ShowProps) {
    const theme = useTheme();

    function handleDelete() {
        if (confirm(`Delete "${post.title}"?`)) {
            router.delete(`/posts/${post.id}`);
        }
    }

    return (
        <AppLayout narrow>
            <div className="mb-6 flex items-center justify-between gap-4">
                <Link href="/posts" className={theme.controls.buttonGhost}>
                    &larr; All articles
                </Link>

                {canEdit && (
                    <div className="flex items-center gap-2">
                        <Link href={`/posts/${post.id}/edit`} className={theme.controls.buttonSecondary}>
                            Edit story
                        </Link>
                        <button type="button" onClick={handleDelete} className={theme.controls.buttonDanger}>
                            Delete
                        </button>
                    </div>
                )}
            </div>

            <article className={`${theme.controls.card} p-6 sm:p-10`}>
                <header className={`border-b ${theme.colors.borderSubtle} pb-6`}>
                    <div className="flex flex-wrap items-center gap-2.5 text-[12px] text-[#78716C]">
                        <span>{readingMinutes(post.body)} min read</span>
                        <span>&bull;</span>
                        <span className={theme.typography.mono}>Article #{post.id}</span>
                        {!post.published && (
                            <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${theme.colors.warningBorder} ${theme.colors.warningBg} ${theme.colors.warningText}`}
                            >
                                Draft
                            </span>
                        )}
                    </div>

                    <h1 className={`mt-3 ${theme.typography.articleTitle}`}>{post.title}</h1>

                    <div className="mt-5 flex items-center gap-2.5">
                        <span className={theme.controls.avatar}>
                            {(post.user?.name ?? 'U').slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                            <p className="text-[13px] font-semibold text-[#1C1917]">{post.user?.name ?? 'Unknown'}</p>
                            <p className="text-[12px] text-[#78716C]">Author</p>
                        </div>
                    </div>
                </header>

                <div className={`mt-8 whitespace-pre-wrap ${theme.typography.prose}`}>{post.body}</div>
            </article>
        </AppLayout>
    );
}
