import { Form, Link } from '@inertiajs/react';

import AuthLayout from '../../layouts/AuthLayout';
import { useTheme } from '../../theme';

interface RegisterProps {
    redirect?: string | null;
}

export default function Register({ redirect }: RegisterProps) {
    const theme = useTheme();
    const loginHref = redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login';

    return (
        <AuthLayout title="Start writing" subtitle="Create your author account to publish articles.">
            <Form action="/register" method="post" className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        {redirect && <input type="hidden" name="redirect" value={redirect} />}

                        <div>
                            <label htmlFor="name" className={theme.typography.label}>
                                Name
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                autoFocus
                                placeholder="Alice Example"
                                className={`mt-1.5 ${theme.controls.input}`}
                            />
                            {errors.name && (
                                <p className={`mt-1.5 text-[12px] ${theme.colors.dangerText}`}>{errors.name}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="email" className={theme.typography.label}>
                                Email
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                placeholder="you@example.com"
                                className={`mt-1.5 ${theme.controls.input}`}
                            />
                            {errors.email && (
                                <p className={`mt-1.5 text-[12px] ${theme.colors.dangerText}`}>{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password" className={theme.typography.label}>
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                placeholder="••••••••"
                                className={`mt-1.5 ${theme.controls.input}`}
                            />
                            {errors.password && (
                                <p className={`mt-1.5 text-[12px] ${theme.colors.dangerText}`}>{errors.password}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password_confirmation" className={theme.typography.label}>
                                Confirm Password
                            </label>
                            <input
                                id="password_confirmation"
                                name="password_confirmation"
                                type="password"
                                required
                                placeholder="••••••••"
                                className={`mt-1.5 ${theme.controls.input}`}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className={`${theme.controls.buttonPrimary} mt-1 w-full`}
                        >
                            {processing ? 'Creating account...' : 'Create account'}
                        </button>

                        <p className={`text-center text-[13px] ${theme.colors.textMuted}`}>
                            Already have an account?{' '}
                            <Link href={loginHref} className={theme.controls.link}>
                                Sign in
                            </Link>
                        </p>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
