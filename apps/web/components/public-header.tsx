import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { BrandLogo } from '@/components/brand-logo';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';

export async function PublicHeader() {
  const t = await getTranslations('common');
  const tAuth = await getTranslations('auth');

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      {/* No celular (até 640px) tudo fica mais justo: em espanhol, com
          "Iniciar sesión", os botões passavam da tela, a página rolava para o
          lado e o logo era espremido até sumir. Lá o botão diz "Entrar" e o
          idioma vira só o globo. */}
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <BrandLogo size={32} showName alt={t('appName')} />
        </Link>
        <div className="flex items-center gap-0.5 sm:gap-1">
          <Button asChild variant="ghost" size="sm" className="h-11 px-2.5 sm:px-4">
            <Link href="/programs">{t('programs')}</Link>
          </Button>
          <Button asChild size="sm" className="h-11 px-3 sm:px-4">
            <Link href="/login">
              <span className="sm:hidden">{t('signInShort')}</span>
              <span className="hidden sm:inline">{tAuth('login')}</span>
            </Link>
          </Button>
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
