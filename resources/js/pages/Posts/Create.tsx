import { Form, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import { useTheme } from '../../theme';

export default function Create() {
    const theme = useTheme();

    return (
        <AppLayout narrow title="Write a story" subtitle="Draft your thoughts or publish directly to the journal.">
            <div className={`${theme.controls.card} p-6 sm:p-8`}>
                <Form action="/posts" method="post" className="flex flex-col gap-5">
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label htmlFor="title" className={theme.typography.label}>
                                    Headline
                                </label>
                                <input
                                    id="title"
                                    name="title"
                                    type="text"
                                    required
                                    autoFocus
                                    placeholder="Give your story a compelling title..."
                                    className={`mt-1.5 ${theme.controls.input} font-serif text-[20px]`}
                                />
                                {errors.title && (
                                    <p className={`mt-1.5 text-[12px] ${theme.colors.dangerText}`}>{errors.title}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="body" className={theme.typography.label}>
                                    Story
                                </label>
                                <textarea
                                    id="body"
                                    name="body"
                                    rows={10}
                                    required
                                    placeholder="Tell your story..."
                                    className={`mt-1.5 ${theme.controls.input} leading-[24px]`}
                                />
                                {errors.body && (
                                    <p className={`mt-1.5 text-[12px] ${theme.colors.dangerText}`}>{errors.body}</p>
                                )}
                            </div>

                            <label
                                className={`flex cursor-pointer items-center gap-2.5 text-[13px] ${theme.colors.textSecondary}`}
                            >
                                <input
                                    type="checkbox"
                                    name="published"
                                    value="true"
                                    defaultChecked
                                    className={theme.controls.checkbox}
                                />
                                Publish immediately (uncheck to save as draft)
                            </label>

                            <div className="flex items-center gap-3 border-t border-[#E7DFD3] pt-4">
                                <button type="submit" disabled={processing} className={theme.controls.buttonPrimary}>
                                    {processing ? 'Publishing...' : 'Save story'}
                                </button>
                                <Link href="/dashboard" className={theme.controls.buttonGhost}>
                                    Cancel
                                </Link>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </AppLayout>
    );
}
