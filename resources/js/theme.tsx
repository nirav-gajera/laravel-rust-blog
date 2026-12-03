import { createContext, useContext, type ReactNode } from 'react';

export interface Theme {
    name: string;
    colors: {
        bgApp: string;
        bgHeader: string;
        bgSurface: string;
        bgSubtle: string;
        borderSubtle: string;
        borderStrong: string;
        textPrimary: string;
        textSecondary: string;
        textMuted: string;
        accentMuted: string;
        successText: string;
        successBg: string;
        successBorder: string;
        warningText: string;
        warningBg: string;
        warningBorder: string;
        dangerText: string;
        dangerBg: string;
        dangerBorder: string;
    };
    typography: {
        heroTitle: string;
        pageTitle: string;
        articleTitle: string;
        sectionTitle: string;
        cardTitle: string;
        body: string;
        prose: string;
        caption: string;
        mono: string;
        label: string;
    };
    spacing: {
        pagePad: string;
        cardPad: string;
    };
    controls: {
        buttonPrimary: string;
        buttonSecondary: string;
        buttonDanger: string;
        buttonGhost: string;
        input: string;
        checkbox: string;
        link: string;
        navItem: string;
        navItemActive: string;
        card: string;
        cardInteractive: string;
        brandBadge: string;
        avatar: string;
    };
}

export const WARM_BLOG_THEME: Theme = {
    name: 'warm-editorial',
    colors: {
        bgApp: 'bg-[#FAF7F2]',
        bgHeader: 'bg-[#FAF7F2]/90',
        bgSurface: 'bg-[#FFFFFF]',
        bgSubtle: 'bg-[#F3EDE2]',
        borderSubtle: 'border-[#E7DFD3]',
        borderStrong: 'border-[#D6CBB9]',
        textPrimary: 'text-[#1C1917]',
        textSecondary: 'text-[#44403C]',
        textMuted: 'text-[#78716C]',
        accentMuted: 'bg-amber-100/80 text-amber-900 border-amber-300/70',
        successText: 'text-emerald-800',
        successBg: 'bg-emerald-50',
        successBorder: 'border-emerald-200',
        warningText: 'text-amber-800',
        warningBg: 'bg-amber-50',
        warningBorder: 'border-amber-200',
        dangerText: 'text-rose-700',
        dangerBg: 'bg-rose-50',
        dangerBorder: 'border-rose-200',
    },
    typography: {
        heroTitle: 'font-serif text-[36px] sm:text-[44px] leading-[1.1] tracking-[-0.02em] text-[#1C1917]',
        pageTitle: 'font-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.015em] text-[#1C1917]',
        articleTitle: 'font-serif text-[32px] sm:text-[40px] leading-[1.12] tracking-[-0.02em] text-[#1C1917]',
        sectionTitle: 'text-[14px] font-semibold tracking-[0.01em] text-[#1C1917]',
        cardTitle: 'font-serif text-[22px] leading-[1.25] text-[#1C1917]',
        body: 'text-[14px] leading-[22px] text-[#44403C]',
        prose: 'text-[16px] leading-[28px] text-[#292524]',
        caption: 'text-[11px] font-semibold uppercase tracking-[0.08em] text-[#78716C]',
        mono: 'font-mono text-[12px] text-[#78716C]',
        label: 'block text-[13px] font-medium text-[#292524]',
    },
    spacing: {
        pagePad: 'px-4 py-8 sm:px-6 sm:py-10',
        cardPad: 'p-5 sm:p-6',
    },
    controls: {
        buttonPrimary:
            'inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#B45309] px-4 py-2 text-[13px] font-semibold text-white shadow-xs transition duration-150 hover:bg-[#92400E] active:bg-[#78350F] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2] disabled:pointer-events-none disabled:opacity-45 cursor-pointer',
        buttonSecondary:
            'inline-flex items-center justify-center gap-2 rounded-[8px] border border-[#D6CBB9] bg-white px-4 py-2 text-[13px] font-medium text-[#292524] transition duration-150 hover:border-[#B45309]/50 hover:bg-[#F5EFE6] active:bg-[#EDE4D5] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2] disabled:pointer-events-none disabled:opacity-45 cursor-pointer',
        buttonDanger:
            'inline-flex items-center justify-center gap-2 rounded-[8px] border border-rose-200 bg-rose-50 px-3.5 py-2 text-[13px] font-medium text-rose-700 transition duration-150 hover:border-rose-300 hover:bg-rose-100 active:bg-rose-200/70 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2] disabled:pointer-events-none disabled:opacity-45 cursor-pointer',
        buttonGhost:
            'inline-flex items-center justify-center gap-2 rounded-[8px] px-3 py-1.5 text-[13px] font-medium text-[#57534E] transition duration-150 hover:bg-[#EDE4D5]/70 hover:text-[#1C1917] active:bg-[#E5DAC7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] disabled:pointer-events-none disabled:opacity-45 cursor-pointer',
        input: 'w-full rounded-[8px] border border-[#D6CBB9] bg-white px-3.5 py-2.5 text-[14px] text-[#1C1917] placeholder-[#A8A29E] transition duration-150 hover:border-[#A8A29E] focus:border-[#B45309] focus:outline-none focus:ring-2 focus:ring-[#D97706]/20 disabled:cursor-not-allowed disabled:opacity-50',
        checkbox:
            'size-4 rounded-[4px] border-[#D6CBB9] bg-white accent-[#B45309] focus-visible:ring-2 focus-visible:ring-[#D97706]',
        link: 'font-medium text-[#B45309] underline decoration-[#B45309]/40 underline-offset-4 transition hover:text-[#92400E] hover:decoration-[#92400E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] rounded-[4px]',
        navItem:
            'rounded-[8px] px-3 py-1.5 text-[13px] font-medium text-[#57534E] transition duration-150 hover:bg-[#EDE4D5]/70 hover:text-[#1C1917] active:bg-[#E5DAC7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]',
        navItemActive:
            'rounded-[8px] bg-[#EDE4D5] px-3 py-1.5 text-[13px] font-semibold text-[#92400E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]',
        card: 'rounded-[12px] border border-[#E7DFD3] bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04)]',
        cardInteractive:
            'group block rounded-[12px] border border-[#E7DFD3] bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04)] transition duration-150 hover:border-[#C28E5C] hover:shadow-[0_6px_18px_rgba(180,83,9,0.08)] active:scale-[0.998] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]',
        brandBadge:
            'flex size-7 items-center justify-center rounded-[8px] bg-gradient-to-br from-[#D97706] to-[#9A3412] text-[12px] font-bold text-white shadow-xs',
        avatar: 'flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[12px] font-semibold text-amber-900 ring-1 ring-inset ring-amber-300',
    },
};

const ThemeContext = createContext<Theme>(WARM_BLOG_THEME);

export function ThemeProvider({ theme = WARM_BLOG_THEME, children }: { theme?: Theme; children: ReactNode }) {
    return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
    return useContext(ThemeContext);
}
