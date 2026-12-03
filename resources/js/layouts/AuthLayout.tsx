import type { ReactNode } from 'react';
import { Link } from '@inertiajs/react';

import { useTheme } from '../theme';

interface AuthLayoutProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
}

export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
    const theme = useTheme();

    return (
        <div className={`flex min-h-screen flex-col items-center justify-center ${theme.colors.bgApp} px-4 py-10`}>
            <div className="w-full max-w-[400px]">
                <div className="mb-6 flex items-center justify-between">
                    <Link
                        href="/"
                        className={`inline-flex items-center gap-2.5 rounded-[8px] text-[13px] font-medium ${theme.colors.textSecondary} transition hover:${theme.colors.textPrimary} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]`}
                    >
                        <span className={theme.controls.brandBadge}>LR</span>
                        <span className="font-serif text-[18px] text-[#1C1917]">Journal</span>
                    </Link>

                    <Link href="/posts" className={theme.controls.buttonGhost}>
                        Browse articles
                    </Link>
                </div>

                <div className={`${theme.controls.card} p-6 sm:p-7`}>
                    <h1 className={theme.typography.pageTitle}>{title}</h1>
                    {subtitle && <p className={`mt-1.5 ${theme.typography.body}`}>{subtitle}</p>}
                    <div className="mt-6">{children}</div>
                </div>
            </div>
        </div>
    );
}
