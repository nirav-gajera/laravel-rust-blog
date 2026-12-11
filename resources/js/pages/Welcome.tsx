import { Link, usePage } from '@inertiajs/react';

import AppLayout from '../layouts/AppLayout';
import { useTheme } from '../theme';
import type { Post, SharedProps } from '../types';
import PostBody from '../components/PostBody';
import { readingMinutes } from '../utils/post';

interface WelcomeProps {
    laravelVersion: string;
    recentPosts: Post[];
}

export default function Welcome({ laravelVersion, recentPosts }: WelcomeProps) {
    const theme = useTheme();
    const { props } = usePage<SharedProps>();
    const user = props.auth?.user ?? null;
    const [featured, ...rest] = recentPosts;

    return (
        <AppLayout>
            {/* Editorial masthead — adapts cleanly between guest and signed-in writer */}
            <section className="border-b border-[#E7DFD3] pb-10">
                <div className="flex flex-wrap items-center gap-2">
                    <span
                        className={`inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-semibold ${theme.colors.accentMuted}`}
                    >
                        Engineering Journal
                    </span>
                    <span className={theme.typography.mono}>Laravel for Rust v{laravelVersion}</span>
                </div>

                <h1 className={`mt-4 max-w-2xl ${theme.typography.heroTitle}`}>
                    Stories, notes &amp; ideas from our writers.
                </h1>

                {user ? (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50/70 px-5 py-4">
                        <div>
                            <p className="text-[14px] font-semibold text-[#1C1917]">Signed in as {user.name}</p>
                            <p className="text-[13px] text-[#57534E]">
                                Ready to publish a new article or continue editing your drafts?
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Link href="/posts/create" className={theme.controls.buttonPrimary}>
                                Write a story
                            </Link>
                            <Link href="/dashboard" className={theme.controls.buttonSecondary}>
                                My Stories
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        <Link href="/register" className={theme.controls.buttonPrimary}>
                            Start writing
                        </Link>
                        <Link href="/posts" className={theme.controls.buttonSecondary}>
                            Read all articles
                        </Link>
                        <span className="text-[13px] text-[#78716C]">
                            Already have an account?{' '}
                            <Link href="/login" className={theme.controls.link}>
                                Sign in
                            </Link>
                        </span>
                    </div>
                )}
            </section>

            {/* Featured latest story */}
            <section className="mt-10">
                <div className="mb-4 flex items-center justify-between">
                    <span className={theme.typography.caption}>Latest Stories</span>
                    <Link href="/posts" className={theme.controls.link}>
                        All articles &rarr;
                    </Link>
                </div>

                {!featured ? (
                    <div
                        className={`rounded-xl border border-dashed ${theme.colors.borderStrong} ${theme.colors.bgSubtle}/40 p-10 text-center`}
                    >
                        <p className={theme.typography.cardTitle}>No articles published yet</p>
                        <p className={`mt-1.5 ${theme.typography.body}`}>
                            {user
                                ? 'Publish your first story to feature it on the front page.'
                                : 'Create an account to publish the very first story.'}
                        </p>
                        <div className="mt-5">
                            <Link href={user ? '/posts/create' : '/register'} className={theme.controls.buttonPrimary}>
                                {user ? 'Write the first story' : 'Create an account'}
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        <Link href={`/posts/${featured.id}`} className={`${theme.controls.cardInteractive} p-6 sm:p-8`}>
                            <div className="flex items-center gap-2 text-[12px] text-[#78716C]">
                                <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${theme.colors.accentMuted}`}
                                >
                                    Featured
                                </span>
                                <span>{readingMinutes(featured.body)} min read</span>
                            </div>
                            <h2 className="mt-3 font-serif text-[28px] leading-[1.2] text-[#1C1917] transition group-hover:text-[#92400E] sm:text-[34px]">
                                {featured.title}
                            </h2>
                            <PostBody
                                html={featured.body}
                                className={`post-preview mt-3 max-w-3xl ${theme.typography.body}`}
                            />
                            <div className="mt-5 flex items-center gap-2.5">
                                <span className={theme.controls.avatar}>
                                    {(featured.user?.name ?? 'U').slice(0, 1).toUpperCase()}
                                </span>
                                <span className="text-[13px] font-medium text-[#292524]">
                                    {featured.user?.name ?? 'Unknown'}
                                </span>
                            </div>
                        </Link>

                        {rest.length > 0 && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {rest.map((post) => (
                                    <Link
                                        key={post.id}
                                        href={`/posts/${post.id}`}
                                        className={`${theme.controls.cardInteractive} ${theme.spacing.cardPad} flex flex-col justify-between`}
                                    >
                                        <div>
                                            <div className="flex items-center justify-between text-[12px] text-[#78716C]">
                                                <span>{readingMinutes(post.body)} min read</span>
                                                <span className={theme.typography.mono}>#{post.id}</span>
                                            </div>
                                            <h3
                                                className={`mt-2 ${theme.typography.cardTitle} transition group-hover:text-[#92400E]`}
                                            >
                                                {post.title}
                                            </h3>
                                            <PostBody
                                                html={post.body}
                                                className={`post-preview mt-2 ${theme.typography.body}`}
                                            />
                                        </div>
                                        <p className="mt-4 text-[12px] font-medium text-[#57534E]">
                                            By {post.user?.name ?? 'Unknown'}
                                        </p>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </section>
        </AppLayout>
    );
}
