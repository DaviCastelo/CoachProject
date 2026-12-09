import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { BrandLogo } from '@/components/brand-logo';

const INSTAGRAM_URL = 'https://www.instagram.com/catempotraining';
const CONTACT_EMAIL = 'hello@catempotraining.com';

/*
 * Rodapé escuro nos dois temas, com marca, atalhos e contato.
 *
 * O antigo era o nome do clube e dois links centralizados num fundo branco,
 * e a página terminava num rabo claro logo depois do painel escuro do CTA.
 * O e-mail aparece escrito por extenso: `mailto:` não abre em todo aparelho,
 * e quem não tem app de e-mail configurado ainda consegue copiar o endereço.
 */
export async function PublicFooter() {
  const t = await getTranslations('common');
  const tAuth = await getTranslations('auth');
  const tLanding = await getTranslations('landing');
  const year = new Date().getFullYear();

  const linkClass =
    'inline-flex min-h-11 items-center text-ink-300 transition-colors hover:text-accent-500 focus-visible:text-accent-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 rounded-sm';

  return (
    <footer className="on-dark border-t border-accent-500/25 bg-ink-950">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <BrandLogo size={44} alt="" />
            <span
              translate="no"
              className="font-display text-2xl uppercase leading-none tracking-[0.04em]"
            >
              {t('appName')}
            </span>
          </div>
          <p className="mt-4 max-w-xs text-pretty text-sm leading-relaxed text-ink-400">
            {tLanding('heroSubtitle')}
          </p>
        </div>

        <nav aria-label={t('appName')}>
          <ul className="flex flex-col text-sm">
            <li>
              <Link href="/programs" className={linkClass}>
                {t('programs')}
              </Link>
            </li>
            <li>
              <Link href="/login" className={linkClass}>
                {tAuth('login')}
              </Link>
            </li>
          </ul>
        </nav>

        <ul className="flex flex-col text-sm">
          <li>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {t('instagram')}
            </a>
          </li>
          <li>
            <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
              {t('contact')}: {CONTACT_EMAIL}
            </a>
          </li>
        </ul>
      </div>

      <div className="border-t border-ink-800">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-ink-400">
          © {year} <span translate="no">{t('appName')}</span>
        </p>
      </div>
    </footer>
  );
}
