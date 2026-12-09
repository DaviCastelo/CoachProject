import { getTranslations, getLocale } from 'next-intl/server';
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  ClipboardPen,
  CreditCard,
  Instagram,
} from 'lucide-react';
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
import { formatDateRange } from '@/lib/format-datetime';
import { ownProgramImage, programImage } from '@/lib/program-image';
import { notEnded } from '@/lib/program-visibility';
import { registrationOpen } from '@/lib/registration-open';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/contact';

export const dynamic = 'force-dynamic';

type ProgramRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  starts_on: string | null;
  ends_on: string | null;
  hero_image_url: string | null;
  form_id: string | null;
  capacity: number | null;
  min_birth_year: number | null;
  max_birth_year: number | null;
  registration_opens_at: string | null;
  registration_closes_at: string | null;
};

/**
 * Slug do formulário do programa quando dá para se inscrever agora; null se
 * não der. Só conta as inscrições quando o programa tem limite de vagas, então
 * no caso comum (sem limite) é uma consulta só.
 */
async function openSignupSlug(
  svc: ReturnType<typeof createServiceClient>,
  program: ProgramRow,
): Promise<string | null> {
  if (!program.form_id) return null;
  const { data: form } = await svc
    .from('forms')
    .select('slug, status')
    .eq('id', program.form_id)
    .maybeSingle();
  if (!form) return null;

  let spotsLeft: number | null = null;
  if (program.capacity != null) {
    const { count } = await svc
      .from('registrations')
      .select('id', { count: 'exact', head: true })
      .eq('program_id', program.id)
      .neq('status', 'canceled');
    spotsLeft = program.capacity - (count ?? 0);
  }

  const open = registrationOpen({
    formStatus: form.status as string,
    spotsLeft,
    opensAt: program.registration_opens_at,
    closesAt: program.registration_closes_at,
  });
  return open ? (form.slug as string) : null;
}

export default async function LandingPage() {
  const t = await getTranslations('landing');
  const tPrograms = await getTranslations('programs');
  const locale = await getLocale();

  const svc = createServiceClient();
  const { data } = await svc
    .from('programs')
    .select(
      'id, slug, name, description, starts_on, ends_on, hero_image_url, form_id, capacity, min_birth_year, max_birth_year, registration_opens_at, registration_closes_at',
    )
    .eq('status', 'published')
    .or(notEnded())
    .order('starts_on', { ascending: true, nullsFirst: false })
    .limit(3);

  const programs = (data ?? []) as ProgramRow[];

  // O primeiro da lista é o próximo a acontecer: vira o aviso no topo do hero.
  const next = programs[0] ?? null;
  const signupSlug = next ? await openSignupSlug(svc, next) : null;
  const nextMeta = next
    ? [
        formatDateRange(next.starts_on, next.ends_on, locale),
        next.min_birth_year && next.max_birth_year
          ? // Texto, não número: o ICU formataria 2013 como "2.013" em pt-BR.
            t('heroBirthYears', {
              min: String(next.min_birth_year),
              max: String(next.max_birth_year),
            })
          : null,
      ].filter((part): part is string => Boolean(part))
    : [];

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
        location={t('heroLocation')}
        ticker={[t('tickerPrivate'), t('tickerGroups'), t('tickerCamps')]}
        notice={
          next ? (
            <Link
              href={`/programs/${next.slug}`}
              className="group inline-flex max-w-full items-center gap-5 rounded-md border border-accent-500/40 bg-ink-950/60 px-4 py-3 backdrop-blur-sm transition-colors hover:border-accent-500 hover:bg-ink-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none"
            >
              {/* No computador: rótulo e datas na mesma linha, nome embaixo,
                  para o cartão ficar baixo e o hero caber numa tela de
                  notebook. No celular: rótulo, nome e por último as datas. */}
              <span className="flex min-w-0 flex-col gap-1.5 md:grid md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-x-3">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent-500 md:col-start-1 md:row-start-1">
                  {signupSlug ? (
                    <span className="relative flex size-2" aria-hidden="true">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-500 opacity-75 motion-reduce:animate-none" />
                      <span className="relative inline-flex size-2 rounded-full bg-accent-500" />
                    </span>
                  ) : null}
                  {signupSlug ? t('heroSignupOpen') : t('nextProgram')}
                </span>
                <span
                  translate="no"
                  className="font-display text-2xl uppercase leading-none tracking-wide text-ink-50 md:col-span-2 md:row-start-2"
                >
                  {next.name}
                </span>
                {nextMeta.length > 0 ? (
                  // Cada parte inteira numa linha: a quebra só cai no "·",
                  // nunca no meio de "2013 a 2019".
                  <span className="text-sm text-ink-300 md:col-start-2 md:row-start-1">
                    {nextMeta.map((part, index) => (
                      <span key={part}>
                        {index > 0 ? ' · ' : null}
                        <span className="whitespace-nowrap">{part}</span>
                      </span>
                    ))}
                  </span>
                ) : null}
              </span>
              <ArrowRight
                className="size-5 shrink-0 text-accent-500 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          ) : null
        }
      >
        {/* Com inscrição aberta, o botão principal leva direto ao formulário do
            próximo programa; sem, leva à lista. "Entrar" saiu daqui porque já
            está no cabeçalho, e quem chega pela primeira vez ainda não tem
            conta: no lugar dele, o Instagram, onde os pais acompanham o clube. */}
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild size="lg" className="fx-sweep group hover:-translate-y-0.5">
            <Link href={signupSlug ? `/register/${signupSlug}` : '/programs'}>
              {signupSlug ? tPrograms('registerNow') : t('ctaPrograms')}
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
            className="border-ink-500 bg-ink-950/40 text-ink-50 backdrop-blur-sm hover:-translate-y-0.5 hover:border-ink-300 hover:bg-ink-800 hover:text-ink-50 max-sm:w-14 max-sm:px-0"
          >
            {/* No celular só o ícone, para os dois botões caberem numa linha;
                o nome do perfil continua no aria-label. */}
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('heroInstagramAria', { handle: INSTAGRAM_HANDLE })}
            >
              <Instagram className="size-5" aria-hidden="true" />
              <span translate="no" className="max-sm:hidden">
                @{INSTAGRAM_HANDLE}
              </span>
            </a>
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
          <div className="grid gap-5 md:grid-cols-2">
            {programs.map((p, i) => {
              const dates = formatDateRange(p.starts_on, p.ends_on, locale);

              /*
               * O próximo programa ganha a largura toda e o flyer inteiro.
               * O caso comum é flyer em retrato cheio de texto (o do Christmas
               * Camp tem datas, idades e "acceptance only"): no cartão baixo de
               * `object-cover` ele virava um recorte ilegível do topo.
               */
              if (i === 0) {
                const poster = ownProgramImage(p);
                return (
                  <Link
                    key={p.slug}
                    href={`/programs/${p.slug}`}
                    className="fx-ring fx-stagger-item group block md:col-span-2"
                    style={{ '--i': i } as React.CSSProperties}
                  >
                    <AthleticCard
                      lift
                      className="grid overflow-hidden md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
                    >
                      <div className="relative isolate flex min-h-72 items-center justify-center overflow-hidden bg-ink-950 p-8 sm:p-10">
                        {poster ? (
                          <>
                            {/* O próprio flyer desfocado faz o fundo: as cores dele
                                vazam para fora sem cortar nada da arte. */}
                            <StaticImage
                              src={poster}
                              alt=""
                              fill
                              sizes="40vw"
                              className="-z-10 scale-125 object-cover opacity-50 blur-2xl"
                            />
                            <StaticImage
                              src={poster}
                              alt=""
                              width={1080}
                              height={1350}
                              quality={90}
                              sizes="(max-width: 768px) 80vw, 320px"
                              className="h-auto w-full max-w-[20rem] -rotate-2 rounded-md shadow-2xl shadow-ink-950/70 ring-1 ring-white/10 transition-transform duration-500 group-hover:rotate-0 motion-reduce:transition-none"
                            />
                          </>
                        ) : (
                          <StaticImage
                            src={programImage(p)}
                            alt=""
                            fill
                            sizes="(max-width: 768px) 100vw, 42vw"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="flex flex-col justify-center gap-5 p-6 sm:p-8 md:p-12">
                        <p className="landing-eyebrow">
                          <span className="landing-eyebrow-rule" aria-hidden="true" />
                          {t('nextProgram')}
                        </p>
                        <h3 className="text-balance font-display text-5xl font-normal uppercase leading-[0.9] tracking-[0.01em] md:text-6xl">
                          {p.name}
                        </h3>
                        {dates ? (
                          <p className="inline-flex w-fit items-center gap-2 rounded bg-accent-500 px-3 py-1 text-sm font-semibold text-ink-950">
                            <CalendarDays className="size-4" aria-hidden="true" />
                            {dates}
                          </p>
                        ) : null}
                        {p.description ? (
                          <p className="max-w-prose text-pretty leading-relaxed text-muted-foreground line-clamp-4">
                            {p.description}
                          </p>
                        ) : null}
                        <span className="mt-1 inline-flex items-center gap-2 font-semibold text-foreground transition-colors group-hover:text-accent-700 dark:group-hover:text-accent-500">
                          {t('programCta')}
                          <ArrowRight
                            className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </AthleticCard>
                  </Link>
                );
              }

              return (
                <Link
                  key={p.slug}
                  href={`/programs/${p.slug}`}
                  className="fx-ring fx-stagger-item block"
                  style={{ '--i': i } as React.CSSProperties}
                >
                  <AthleticCard lift className="overflow-hidden">
                    <div className="relative h-56">
                      <StaticImage
                        src={programImage(p)}
                        alt=""
                        fill
                        className="object-cover object-[center_18%]"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 to-transparent" />
                      {dates ? (
                        <span className="absolute bottom-3 left-3 rounded bg-accent-500 px-2 py-0.5 text-xs font-medium text-ink-950">
                          {dates}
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
              );
            })}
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
