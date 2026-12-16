import { useState } from 'react';
import { Link, router } from '@inertiajs/react';

import AppLayout from '../layouts/AppLayout';
import { useTheme } from '../theme';
import type { Post } from '../types';
import PostBody from '../components/PostBody';
import ConfirmationModal from '../components/ConfirmationModal';

interface DashboardProps {
    posts: Post[];
    stats: {
        total: number;
        published: number;
        drafts: number;
    };
}

export default function Dashboard({ posts, stats }: DashboardProps) {
    const theme = useTheme();
    const [postToDelete, setPostToDelete] = useState<Post | null>(null);

    function handleDelete(post: Post) {
        setPostToDelete(post);
    }

    function confirmDelete() {
        if (!postToDelete) return;
        const postId = postToDelete.id;
        setPostToDelete(null);
        router.delete(`/posts/${postId}`);
    }

    return (
        <AppLayout
            title="My Stories"
            subtitle={`${stats.published} published · ${stats.drafts} drafts · ${stats.total} total`}
            actions={
                <Link href="/posts/create" className={theme.controls.buttonPrimary}>
                    Write a story
                </Link>
            }
        >
            {posts.length === 0 ? (
                <div
                    className={`rounded-xl border border-dashed ${theme.colors.borderStrong} ${theme.colors.bgSubtle}/40 p-10 text-center`}
                >
                    <p className={theme.typography.cardTitle}>Your writing desk is empty</p>
                    <p className={`mt-1.5 ${theme.typography.body}`}>
                        Start a draft or publish your first article for readers.
                    </p>
                    <div className="mt-5">
                        <Link href="/posts/create" className={theme.controls.buttonPrimary}>
                            Write your first story
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="grid gap-3">
                    {posts.map((post) => (
                        <article
                            key={post.id}
                            className={`${theme.controls.card} flex flex-wrap items-center justify-between gap-4 p-5`}
                        >
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <Link
                                        href={`/posts/${post.id}`}
                                        className="font-serif text-[20px] leading-snug text-[#1C1917] hover:text-[#92400E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] rounded-sm"
                                    >
                                        {post.title}
                                    </Link>
                                    <span
                                        className={
                                            post.published
                                                ? `rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${theme.colors.successBorder} ${theme.colors.successBg} ${theme.colors.successText}`
                                                : `rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${theme.colors.warningBorder} ${theme.colors.warningBg} ${theme.colors.warningText}`
                                        }
                                    >
                                        {post.published ? 'Published' : 'Draft'}
                                    </span>
                                </div>
                                <PostBody html={post.body} className={`post-preview mt-1.5 ${theme.typography.body}`} />
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                <Link href={`/posts/${post.id}/edit`} className={theme.controls.buttonSecondary}>
                                    Edit
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(post)}
                                    className={theme.controls.buttonDanger}
                                >
                                    Delete
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            <ConfirmationModal
                open={postToDelete !== null}
                title="Delete this story?"
                message={
                    postToDelete
                        ? `"${postToDelete.title}" will be permanently deleted. This action cannot be undone.`
                        : ''
                }
                confirmLabel="Delete story"
                onConfirm={confirmDelete}
                onCancel={() => setPostToDelete(null)}
            />
        </AppLayout>
    );
}
