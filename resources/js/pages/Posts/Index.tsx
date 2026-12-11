import { Form, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import { useTheme } from '../../theme';
import type { Post } from '../../types';
import { formatDateTime, readingMinutes } from '../../utils/post';
import PostBody from '../../components/PostBody';

interface IndexProps {
    posts: Post[];
    filters: {
        search: string;
    };
}

export default function Index({ posts, filters }: IndexProps) {
    const theme = useTheme();

    return (
        <AppLayout title="Articles" subtitle="Read published stories and notes from the community.">
            <Form action="/posts" method="get" className="mb-8 flex items-center gap-2">
                <input
                    name="search"
                    type="search"
                    defaultValue={filters.search}
                    placeholder="Search articles by title or content..."
                    className={`${theme.controls.input} max-w-md`}
                />
                <button type="submit" className={theme.controls.buttonSecondary}>
                    Search
                </button>
            </Form>

            {posts.length === 0 ? (
                <div
                    className={`rounded-xl border border-dashed ${theme.colors.borderStrong} ${theme.colors.bgSubtle}/40 p-10 text-center ${theme.typography.body}`}
                >
                    No published articles match your search.
                </div>
            ) : (
                <div className="grid gap-4">
                    {posts.map((post) => (
                        <Link
                            key={post.id}
                            href={`/posts/${post.id}`}
                            className={`${theme.controls.cardInteractive} ${theme.spacing.cardPad}`}
                        >
                            <div className="flex items-center justify-between text-[12px] text-[#78716C]">
                                <span>{readingMinutes(post.body)} min read</span>
                                <span className={theme.typography.mono} title={post.created_at}>
                                    {formatDateTime(post.created_at)}
                                </span>
                            </div>
                            <h2 className={`mt-2 ${theme.typography.cardTitle} transition group-hover:text-[#92400E]`}>
                                {post.title}
                            </h2>
                            <PostBody html={post.body} className={`post-preview mt-2 ${theme.typography.body}`} />
                            <div className="mt-4 flex items-center gap-2">
                                <span className={theme.controls.avatar}>
                                    {(post.user?.name ?? 'U').slice(0, 1).toUpperCase()}
                                </span>
                                <span className="text-[12px] font-medium text-[#44403C]">
                                    {post.user?.name ?? 'Unknown'}
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </AppLayout>
    );
}
