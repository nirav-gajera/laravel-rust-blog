import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';

import { ThemeProvider } from './theme';

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#B45309',
    },
    setup({ el, App, props }) {
        if (!el) return;

        void import('react-dom/client').then(({ hydrateRoot, createRoot }) => {
            const tree = (
                <ThemeProvider>
                    <App {...props} />
                </ThemeProvider>
            );

            if (el.hasChildNodes()) {
                hydrateRoot(el, tree);
            } else {
                createRoot(el).render(tree);
            }
        });
    },
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
