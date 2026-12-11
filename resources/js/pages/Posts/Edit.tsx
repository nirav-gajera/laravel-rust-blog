import { Form, Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import { useTheme } from '../../theme';
import type { Post } from '../../types';
import RichTextEditor from '../../components/RichTextEditor';

interface EditProps {
    post: Post;
}

export default function Edit({ post }: EditProps) {
    const theme = useTheme();

    return (
        <AppLayout narrow title="Edit story" subtitle={`Updating "${post.title}"`}>
            <div className={`${theme.controls.card} p-6 sm:p-8`}>
                <Form action={`/posts/${post.id}`} method="put" className="flex flex-col gap-5">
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
                                    defaultValue={post.title}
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
                                <RichTextEditor name="body" initialValue={post.body} required className="mt-1.5" />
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
                                    defaultChecked={post.published}
                                    className={theme.controls.checkbox}
                                />
                                Published (visible to all readers)
                            </label>

                            <div className="flex items-center gap-3 border-t border-[#E7DFD3] pt-4">
                                <button type="submit" disabled={processing} className={theme.controls.buttonPrimary}>
                                    {processing ? 'Saving...' : 'Update story'}
                                </button>
                                <Link href={`/posts/${post.id}`} className={theme.controls.buttonGhost}>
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
