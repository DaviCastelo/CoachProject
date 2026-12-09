import { getTranslations, getLocale } from 'next-intl/server';
import { ArrowRight, CalendarCheck, CalendarDays, ClipboardPen, CreditCard } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { StaticImage } from '@/components/static-image';
import { createServiceClient } from '@/lib/supabase/service';
import { Button } from '@/components/ui/button';
import { LandingHero } from '@/components/landing-hero';
import { SectionHeader } from '@/components/section-header';
import { AthleticCard } from '@/components/athletic-card';
import { CoachGrid } from '@/components/coach-grid';
import { FoundersBlock } from '@/components/founders-block';
import { HowItWorks, type Step } from '@/components/how-it-works';
import { FeaturesBand, type Feature } from '@/components/features-band';
import { FinalCta } from '@/components/final-cta';
import { ScrollProgress } from '@/components/scroll-progress';
import { formatDate } from '@/lib/format-datetime';
import { programImage } from '@/lib/program-image';
import { notEnded } from '@/lib/program-visibility';

export const dynamic = 'force-dynamic';

type ProgramRow = {
  slug: string;
  name: string;
  description: string | null;
  starts_on: string | null;
  hero_image_url: string | null;
};

export default async function LandingPage() {
  const t = await getTranslations('landing');
  const locale = await getLocale();

  const svc = createServiceClient();
  const { data } = await svc
    .from('programs')
    .select('slug, name, description, starts_on, hero_image_url')
    .eq('status', 'published')
    .or(notEnded())
    .order('starts_on', { ascending: true, nullsFirst: false })
    .limit(3);

  const programs = (data ?? []) as ProgramRow[];

  const features: Feature[] = [
    {
      id: 'registration',
      icon: ClipboardPen,
      title: t('featureRegistration'),
      text: t('featureRegistrationText'),
    },
    { id: 'payment', icon: CreditCard, title: t('featurePayment'), text: t('featurePaymentText') },
    {
      id: 'schedule',
      icon: CalendarCheck,
      title: t('featureSchedule'),
      text: t('featureScheduleText'),
    },
  ];

  const steps: Step[] = [
    { title: t('step1Title'), text: t('step1Text') },
    { title: t('step2Title'), text: t('step2Text') },
    { title: t('step3Title'), text: t('step3Text') },
  ];

  return (
    <>
      <ScrollProgress />

      <LandingHero
        eyebrow={t('heroEyebrow')}
        photoAlt={t('heroPhotoAlt')}
        lead={t('heroLead')}
        trail={t('heroTrail')}
        subtitle={t('heroSubtitle')}
        ticker={[t('tickerPrivate'), t('tickerGroups'), t('tickerCamps')]}
      >
        {/* Ver Programas na frente de propósito: quem cai aqui pelo Instagram
            ainda não tem conta, e "Entrar" é uma porta fechada para ele. */}
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild size="lg" className="fx-sweep group hover:-translate-y-0.5">
            <Link href="/programs">
              {t('ctaPrograms')}
              <ArrowRight
                className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-ink-500 bg-ink-950/40 text-ink-50 backdrop-blur-sm hover:-translate-y-0.5 hover:border-ink-300 hover:bg-ink-800 hover:text-ink-50"
          >
            <Link href="/login">{t('ctaLogin')}</Link>
          </Button>
        </div>
      </LandingHero>

      <FeaturesBand features={features} />

      <section className="mx-auto max-w-6xl px-4 py-20 md:py-28">
        <SectionHeader eyebrow={t('howEyebrow')} title={t('howTitle')} />
        <HowItWorks steps={steps} />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24 md:pb-32">
        <div className="grid gap-12 lg:grid-cols-[1fr_2.4fr] lg:items-end">
          <SectionHeader className="lg:mb-0" eyebrow={t('meetTeamEyebrow')} title={t('meetTeam')} />
          <CoachGrid roleLabel={t('roleCoach')} />
        </div>
      </section>

      <section className="on-dark fx-cut-top bg-ink-900 pb-20 pt-28 md:pb-28 md:pt-36">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 md:grid-cols-[1.15fr_1fr]">
          <div>
            <SectionHeader
              className="mb-8 md:mb-10"
              eyebrow={t('foundersEyebrow')}
              title={t('foundersTitle')}
            />
            <p className="max-w-xl border-l-2 border-accent-500 pl-6 text-pretty text-xl leading-relaxed text-ink-200 md:text-2xl">
              {t('foundersDescription')}
            </p>
          </div>
          <FoundersBlock roleLabel={t('roleFounder')} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 md:py-28">
        <SectionHeader
          title={t('featuredPrograms')}
          action={
            <Link
              href="/programs"
              className="group inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-foreground underline-offset-4 hover:text-accent-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:text-accent-500"
            >
              {t('viewAllPrograms')}
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          }
        />
        {programs.length === 0 ? (
          <div className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-dashed border-border px-6 py-10 sm:flex-row sm:items-center sm:px-8">
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent-500/10 ring-1 ring-accent-500/35">
              <CalendarDays
                className="size-6 text-accent-700 dark:text-accent-500"
                aria-hidden="true"
              />
            </span>
            <p className="max-w-xl text-pretty text-muted-foreground">{t('noPrograms')}</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {programs.map((p, i) => (
              <Link
                key={p.slug}
                href={`/programs/${p.slug}`}
                className="fx-ring fx-stagger-item block"
                style={{ '--i': i } as React.CSSProperties}
              >
                <AthleticCard lift className="overflow-hidden">
                  <div className="relative h-52">
                    <StaticImage
                      src={programImage(p)}
                      alt=""
                      fill
                      className="object-cover object-[center_18%]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 to-transparent" />
                    {p.starts_on ? (
                      <span className="absolute bottom-3 left-3 rounded bg-accent-500 px-2 py-0.5 text-xs font-medium text-ink-950">
                        {formatDate(p.starts_on, locale)}
                      </span>
                    ) : null}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-2xl font-normal uppercase leading-none tracking-[0.02em]">
                      {p.name}
                    </h3>
                    {p.description ? (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-2">
                        {p.description}
                      </p>
                    ) : null}
                  </div>
                </AthleticCard>
              </Link>
            ))}
          </div>
        )}
      </section>

      <FinalCta title={t('finalCtaTitle')} subtitle={t('finalCtaSubtitle')}>
        <Button asChild size="lg" className="fx-sweep group hover:-translate-y-0.5">
          <Link href="/programs">
            {t('ctaPrograms')}
            <ArrowRight
              className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="border-ink-500 bg-ink-950/40 text-ink-50 backdrop-blur-sm hover:-translate-y-0.5 hover:border-ink-300 hover:bg-ink-800 hover:text-ink-50"
        >
          <Link href="/login">{t('ctaLogin')}</Link>
        </Button>
      </FinalCta>
    </>
  );
}
