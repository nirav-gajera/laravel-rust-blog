import { Link } from '@inertiajs/react';

import { useTheme } from '../theme';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    const theme = useTheme();

    return (
        <div className={`flex min-h-screen items-center justify-center ${theme.colors.bgApp} px-6`}>
            <main className={`${theme.controls.card} flex flex-col items-center gap-4 p-8 text-center`}>
                <div className="flex items-center gap-4">
                    <span
                        className={`border-r ${theme.colors.borderStrong} pr-4 font-mono text-[20px] font-semibold ${theme.colors.textPrimary}`}
                    >
                        {error.status}
                    </span>
                    <p className={theme.typography.body}>{error.message}</p>
                </div>
                <Link href="/" className={theme.controls.buttonSecondary}>
                    Back to Home
                </Link>
            </main>
        </div>
    );
}
