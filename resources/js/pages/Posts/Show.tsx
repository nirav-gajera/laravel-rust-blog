import { useState } from 'react';
import { Form, Link, router, usePage } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import { useTheme } from '../../theme';
import type { Comment, Post, SharedProps } from '../../types';
import { formatDateTime, readingMinutes } from '../../utils/post';
import PostBody from '../../components/PostBody';
import ConfirmationModal from '../../components/ConfirmationModal';

interface ShowProps {
    post: Post;
    comments: Comment[];
    canEdit: boolean;
}

export default function Show({ post, comments, canEdit }: ShowProps) {
    const theme = useTheme();
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const { props } = usePage<SharedProps>();
    const currentUser = props.auth?.user ?? null;
    const redirectParam = encodeURIComponent(`/posts/${post.id}`);

    function handleDelete() {
        setDeleteModalOpen(true);
    }

    function confirmDelete() {
        setDeleteModalOpen(false);
        router.delete(`/posts/${post.id}`);
    }

    function handleDeleteComment(comment: Comment) {
        if (confirm('Delete this comment?')) {
            router.delete(`/posts/${post.id}/comments/${comment.id}`, {
                preserveScroll: true,
            });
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
                    <div className="flex flex-wrap items-center gap-2.5 text-[12px] text-[#78716C] justify-between">
                        <span>{readingMinutes(post.body)} min read</span>
                        <span className={theme.typography.mono} title={post.created_at}>
                            {formatDateTime(post.created_at)}
                        </span>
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

                <PostBody html={post.body} className={`mt-8 ${theme.typography.prose}`} />
            </article>

            {/* Comments section */}
            <section className="mt-10">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-serif text-[24px] text-[#1C1917]">
                        Responses{' '}
                        <span className={`ml-1 text-[16px] ${theme.colors.textMuted}`}>({comments.length})</span>
                    </h2>
                </div>

                {currentUser ? (
                    <div className={`${theme.controls.card} mb-6 p-5`}>
                        <Form
                            action={`/posts/${post.id}/comments`}
                            method="post"
                            resetOnSuccess
                            options={{ preserveScroll: true }}
                            className="flex flex-col gap-3"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="flex items-center gap-2.5">
                                        <span className={theme.controls.avatar}>
                                            {currentUser.name.slice(0, 1).toUpperCase()}
                                        </span>
                                        <span className="text-[13px] font-medium text-[#292524]">
                                            {currentUser.name}
                                        </span>
                                    </div>

                                    <div>
                                        <label htmlFor="comment-body" className="sr-only">
                                            Add a comment
                                        </label>
                                        <textarea
                                            id="comment-body"
                                            name="body"
                                            rows={3}
                                            required
                                            placeholder="Share your thoughts on this article..."
                                            className={theme.controls.input}
                                        />
                                        {errors.body && (
                                            <p className={`mt-1.5 text-[12px] ${theme.colors.dangerText}`}>
                                                {errors.body}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className={theme.controls.buttonPrimary}
                                        >
                                            {processing ? 'Posting...' : 'Post comment'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </div>
                ) : (
                    <div
                        className={`mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border ${theme.colors.borderSubtle} ${theme.colors.bgSubtle}/60 px-5 py-4`}
                    >
                        <div>
                            <p className="text-[14px] font-semibold text-[#1C1917]">Join the conversation</p>
                            <p className={theme.typography.body}>
                                Sign in or create an account to leave a comment on this article.
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Link href={`/login?redirect=${redirectParam}`} className={theme.controls.buttonSecondary}>
                                Sign in
                            </Link>
                            <Link href={`/register?redirect=${redirectParam}`} className={theme.controls.buttonPrimary}>
                                Create account
                            </Link>
                        </div>
                    </div>
                )}

                {comments.length === 0 ? (
                    <div
                        className={`rounded-xl border border-dashed ${theme.colors.borderStrong} ${theme.colors.bgSubtle}/30 p-8 text-center ${theme.typography.body}`}
                    >
                        No comments yet. Be the first to share your thoughts.
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {comments.map((comment) => {
                            const canDelete = currentUser !== null && (currentUser.id === comment.user_id || canEdit);

                            return (
                                <div key={comment.id} className={`${theme.controls.card} p-5`}>
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <span className={theme.controls.avatar}>
                                                {(comment.user?.name ?? 'U').slice(0, 1).toUpperCase()}
                                            </span>
                                            <div>
                                                <p className="text-[13px] font-semibold text-[#1C1917]">
                                                    {comment.user?.name ?? 'Unknown'}
                                                </p>
                                                <p className="text-[12px] text-[#78716C]" title={comment.created_at}>
                                                    {formatDateTime(comment.created_at)}
                                                </p>
                                            </div>
                                        </div>

                                        {canDelete && (
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteComment(comment)}
                                                className={theme.controls.buttonGhost}
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>

                                    <p className={`mt-3 whitespace-pre-wrap ${theme.typography.body}`}>
                                        {comment.body}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            <ConfirmationModal
                open={deleteModalOpen}
                title="Delete this story?"
                message={`"${post.title}" will be permanently deleted. This action cannot be undone.`}
                confirmLabel="Delete story"
                onConfirm={confirmDelete}
                onCancel={() => setDeleteModalOpen(false)}
            />
        </AppLayout>
    );
}
