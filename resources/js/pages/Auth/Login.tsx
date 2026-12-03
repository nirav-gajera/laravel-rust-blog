import { Form, Link } from '@inertiajs/react';

import AuthLayout from '../../layouts/AuthLayout';
import { useTheme } from '../../theme';

export default function Login() {
    const theme = useTheme();

    return (
        <AuthLayout title="Welcome back" subtitle="Sign in to write and manage your stories.">
            <Form action="/login" method="post" className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label htmlFor="email" className={theme.typography.label}>
                                Email
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                autoFocus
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

                        <label
                            className={`flex cursor-pointer items-center gap-2 text-[13px] ${theme.colors.textSecondary}`}
                        >
                            <input type="checkbox" name="remember" value="true" className={theme.controls.checkbox} />
                            Remember me
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className={`${theme.controls.buttonPrimary} mt-1 w-full`}
                        >
                            {processing ? 'Signing in...' : 'Sign in'}
                        </button>

                        <p className={`text-center text-[13px] ${theme.colors.textMuted}`}>
                            New to the journal?{' '}
                            <Link href="/register" className={theme.controls.link}>
                                Create an account
                            </Link>
                        </p>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
