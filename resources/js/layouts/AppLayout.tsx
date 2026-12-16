import { useState, type ReactNode } from 'react';
import { Link, router, usePage } from '@inertiajs/react';

import { useTheme } from '../theme';
import type { SharedProps } from '../types';
import ConfirmationModal from '../components/ConfirmationModal';

interface AppLayoutProps {
    title?: string;
    subtitle?: string;
    actions?: ReactNode;
    narrow?: boolean;
    children: ReactNode;
}

export default function AppLayout({ title, subtitle, actions, narrow = false, children }: AppLayoutProps) {
    const theme = useTheme();
    const page = usePage<SharedProps>();
    const [logoutModalOpen, setLogoutModalOpen] = useState(false);

    const user = page.props.auth?.user ?? null;
    const toast = typeof page.flash?.toast === 'string' ? page.flash.toast : null;
    const status = typeof page.props.status === 'string' ? page.props.status : null;
    const banner = toast ?? status;
    const currentPath = page.url.split('?')[0];

    function isActive(href: string): boolean {
        if (href === '/') return currentPath === '/';
        return currentPath === href || currentPath.startsWith(`${href}/`);
    }

    function handleLogout() {
        setLogoutModalOpen(false);
        router.post('/logout');
    }

    return (
        <div className={`flex min-h-screen flex-col ${theme.colors.bgApp} ${theme.colors.textPrimary}`}>
            <header
                className={`sticky top-0 z-30 border-b ${theme.colors.borderSubtle} ${theme.colors.bgHeader} backdrop-blur-md`}
            >
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
                    <div className="flex items-center gap-6">
                        <Link
                            href="/"
                            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                        >
                            <span className={theme.controls.brandBadge}>LR</span>
                            <span className="font-serif text-[20px] tracking-[-0.01em] text-[#1C1917]">
                                {page.props.name || 'Laravel Rust'} Journal
                            </span>
                        </Link>

                        <nav className="hidden items-center gap-1 sm:flex">
                            <Link
                                href="/"
                                className={isActive('/') ? theme.controls.navItemActive : theme.controls.navItem}
                            >
                                Home
                            </Link>
                            <Link
                                href="/posts"
                                className={
                                    currentPath === '/posts' ||
                                    (currentPath.startsWith('/posts/') && currentPath !== '/posts/create')
                                        ? theme.controls.navItemActive
                                        : theme.controls.navItem
                                }
                            >
                                Articles
                            </Link>
                            {user && (
                                <Link
                                    href="/dashboard"
                                    className={
                                        isActive('/dashboard') ? theme.controls.navItemActive : theme.controls.navItem
                                    }
                                >
                                    My Stories
                                </Link>
                            )}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2">
                        {user ? (
                            <>
                                <Link href="/posts/create" className={theme.controls.buttonPrimary}>
                                    Write
                                </Link>
                                <Link
                                    href="/dashboard"
                                    className="hidden items-center gap-2 rounded-full border border-[#E7DFD3] bg-white py-1 pl-1 pr-3 text-[13px] font-medium text-[#292524] transition hover:border-[#C28E5C] sm:inline-flex"
                                >
                                    <span className={theme.controls.avatar}>{user.name.slice(0, 1).toUpperCase()}</span>
                                    <span className="max-w-30 truncate">{user.name}</span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setLogoutModalOpen(true)}
                                    className={theme.controls.buttonGhost}
                                >
                                    Sign out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className={theme.controls.buttonGhost}>
                                    Sign in
                                </Link>
                                <Link href="/register" className={theme.controls.buttonPrimary}>
                                    Start writing
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main className={`mx-auto w-full ${narrow ? 'max-w-5xl' : 'max-w-5xl'} flex-1 ${theme.spacing.pagePad}`}>
                {banner && (
                    <div
                        className={`mb-6 flex items-center justify-between rounded-lg border ${theme.colors.successBorder} ${theme.colors.successBg} px-4 py-3 text-[13px] font-medium ${theme.colors.successText}`}
                    >
                        <span>{banner}</span>
                    </div>
                )}

                {(title || subtitle || actions) && (
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#E7DFD3] pb-6">
                        <div className="flex flex-col gap-1.5">
                            {title && <h1 className={theme.typography.pageTitle}>{title}</h1>}
                            {subtitle && <p className={theme.typography.body}>{subtitle}</p>}
                        </div>
                        {actions && <div className="flex items-center gap-2">{actions}</div>}
                    </div>
                )}

                {children}
            </main>

            <footer className={`border-t ${theme.colors.borderSubtle} ${theme.colors.bgSubtle}/50`}>
                <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-[12px] text-[#78716C] sm:px-6">
                    <span>Built with Laravel for Rust, Inertia v3 &amp; React</span>
                    <div className="flex items-center gap-4">
                        <Link href="/" className="hover:text-[#1C1917]">
                            Home
                        </Link>
                        <Link href="/posts" className="hover:text-[#1C1917]">
                            Articles
                        </Link>
                        {user ? (
                            <Link href="/dashboard" className="hover:text-[#1C1917]">
                                My Stories
                            </Link>
                        ) : (
                            <Link href="/login" className="hover:text-[#1C1917]">
                                Sign in
                            </Link>
                        )}
                    </div>
                </div>
            </footer>

            <ConfirmationModal
                open={logoutModalOpen}
                title="Sign out?"
                message="You will need to sign in again to manage your stories and comments."
                confirmLabel="Sign out"
                onConfirm={handleLogout}
                onCancel={() => setLogoutModalOpen(false)}
            />
        </div>
    );
}
