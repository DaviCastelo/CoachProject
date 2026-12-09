'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname, routing } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Globe, Check } from 'lucide-react';

const LABELS: Record<string, string> = {
  en: 'English',
  'pt-BR': 'Português (Brasil)',
  es: 'Español',
};

function shortCode(locale: string): string {
  return locale === 'pt-BR' ? 'PT' : locale.toUpperCase();
}

export function LocaleSwitcher() {
  const locale = useLocale();
  const tNav = useTranslations('nav');
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function choose(next: string) {
    setOpen(false);
    if (next === locale) return;
    // client navigation (no full refresh) — startTransition re-renders the
    // localized server components for the new locale.
    startTransition(() => {
      router.replace(pathname, { locale: next });
      router.refresh();
    });
  }

  return (
    <div ref={ref} className="relative">
      <Button
        variant="ghost"
        size="sm"
        // No celular só o globo: o código do idioma não cabia no cabeçalho.
        className="h-11 w-11 gap-1.5 px-0 sm:w-auto sm:px-4"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={tNav('changeLanguage')}
      >
        <Globe className="h-5 w-5" />
        <span className="hidden text-xs uppercase sm:inline">{shortCode(locale)}</span>
      </Button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-1 min-w-48 overflow-hidden rounded-md border bg-card text-card-foreground shadow-lg"
        >
          {routing.locales.map((l) => (
            <button
              key={l}
              type="button"
              role="menuitemradio"
              aria-checked={l === locale}
              onClick={() => choose(l)}
              className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
            >
              <span>{LABELS[l] ?? l}</span>
              {l === locale ? <Check className="h-4 w-4" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
