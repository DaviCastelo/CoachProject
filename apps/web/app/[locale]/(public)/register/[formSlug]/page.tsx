import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { parseFormSchema } from '@ca-tempo/domain';
import { createServiceClient } from '@/lib/supabase/service';
import { createClient } from '@/lib/supabase/server';
import { Link, routing } from '@/i18n/routing';
import { loadProgram, resolveWaiverTemplateId } from './registration-helpers';
import { RegisterForm, type KnownAthlete, type KnownGuardian, type ProgramOption, type WaiverInfo } from './register-form';
import { AthleticCard } from '@/components/athletic-card';
import { ProgramPoster } from '@/components/program-poster';
import { absoluteImageUrl, ownProgramImage } from '@/lib/program-image';

export const dynamic = 'force-dynamic';

function pickDescription(...candidates: (string | null | undefined)[]): string | null {
  for (const c of candidates) {
    const text = c?.trim();
    if (text) return text;
  }
  return null;
}

type PageProps = {
  params: Promise<{ locale: string; formSlug: string }>;
};

/*
 * É este o link que vai para o grupo das famílias. Sem metadados próprios, o
 * preview no WhatsApp saía só "CA Tempo Training", sem o nome do evento e sem
 * imagem.
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { formSlug } = await params;
  const svc = createServiceClient();
  const { data: form } = await svc
    .from('forms')
    .select('id, name, description')
    .eq('slug', formSlug)
    .eq('status', 'published')
    .maybeSingle();
  if (!form) return {};

  const program = await loadProgram(svc, form.id);
  const own = program ? ownProgramImage(program) : null;
  const image = own ? absoluteImageUrl(own, process.env.NEXT_PUBLIC_SITE_URL) : null;
  // A descrição do programa é a que aparece no site; o preview do link usa a
  // mesma para não existirem dois textos diferentes do mesmo evento.
  const description =
    pickDescription(program?.description, form.description) ?? 'Register with CA Tempo Training.';

  return {
    title: `${form.name} — CA Tempo Training`,
    description,
    openGraph: {
      title: form.name,
      description,
      type: 'website',
      ...(image ? { images: [{ url: image, alt: form.name }] } : {}),
    },
    ...(image ? { twitter: { card: 'summary_large_image', images: [image] } } : {}),
  };
}

export default async function RegisterPage({ params }: PageProps) {
  const { locale, formSlug } = await params;
  const t = await getTranslations('register');
  const svc = createServiceClient();

  const { data: form } = await svc
    .from('forms')
    .select('id, organization_id, name, description, status, success_message, requires_waiver, requires_payment')
    .eq('slug', formSlug)
    .eq('status', 'published')
    .maybeSingle();

  if (!form) notFound();

  const { data: version } = await svc
    .from('form_versions')
    .select('id, schema, version')
    .eq('form_id', form.id)
    .not('published_at', 'is', null)
    .order('version', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!version) notFound();

  const schema = parseFormSchema(version.schema);

  const program = await loadProgram(svc, form.id);

  let options: ProgramOption[] = [];
  if (program) {
    const { data: opts } = await svc
      .from('program_options')
      .select('id, name, description, price_cents')
      .eq('program_id', program.id)
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    options = (opts ?? []) as ProgramOption[];
  }

  let waiver: WaiverInfo | null = null;
  if (form.requires_waiver) {
    const templateId = await resolveWaiverTemplateId(svc, form.organization_id, program);
    if (templateId) {
      const { data: tpl } = await svc
        .from('waiver_templates')
        .select('id, name, body_markdown')
        .eq('id', templateId)
        .eq('is_active', true)
        .maybeSingle();
      if (tpl) waiver = { id: tpl.id, name: tpl.name, body: tpl.body_markdown };
    }
  }

  // Formulário pago sem preço disponível, por exemplo com o programa de volta
  // em rascunho. Mostrar os campos faria a família preencher tudo para só
  // então ser recusada pela RPC.
  const closed = form.requires_payment && options.length === 0;

  const family = await loadKnownFamily(form.organization_id);
  const returnPath =
    locale === routing.defaultLocale
      ? `/register/${formSlug}`
      : `/${locale}/register/${formSlug}`;

  const poster = program ? ownProgramImage(program) : null;
  const description = pickDescription(program?.description, form.description);

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-8">
      <AthleticCard className="accent-border-top overflow-visible p-4 sm:p-6">
        {poster ? (
          <ProgramPoster src={poster} alt={form.name} priority className="mb-6 max-w-xs" />
        ) : null}
        <h1 className="mb-1 font-display text-3xl uppercase tracking-wide">{form.name}</h1>
        {description ? (
          <p className="mb-6 whitespace-pre-line text-muted-foreground">{description}</p>
        ) : null}

        {family.signedIn || closed ? null : (
          <p className="mb-6 text-sm">
            <Link
              href={{ pathname: '/login', query: { redirect: returnPath } }}
              className="font-medium text-accent-700 underline-offset-4 hover:underline dark:text-accent-500"
            >
              {t('alreadyWithUs')}
            </Link>
          </p>
        )}

        {closed ? (
          <p className="text-muted-foreground">{t('closed')}</p>
        ) : (
          <RegisterForm
            formVersionId={version.id}
            schema={schema}
            successMessage={form.success_message}
            options={options}
            waiver={waiver}
            knownAthletes={family.athletes}
            knownGuardian={family.guardian}
          />
        )}
      </AthleticCard>
    </main>
  );
}

async function loadKnownFamily(organizationId: string): Promise<{
  signedIn: boolean;
  athletes: KnownAthlete[];
  guardian: KnownGuardian | null;
}> {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return { signedIn: false, athletes: [], guardian: null };

  // auth_athlete_ids(), não a leitura de staff: coach logado não vê o elenco inteiro.
  const [{ data: familyIds }, { data: guardianRow }] = await Promise.all([
    db.rpc('auth_athlete_ids'),
    db
      .from('guardians')
      .select('first_name, last_name, email')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle(),
  ]);

  const ids = familyIds ?? [];
  const { data: athleteRows } =
    ids.length === 0
      ? { data: [] }
      : await db
          .from('athletes')
          .select('id, first_name, last_name, date_of_birth')
          .in('id', ids)
          .eq('organization_id', organizationId)
          .is('deleted_at', null)
          .order('first_name');

  const athletes = ((athleteRows ?? []) as {
    id: string;
    first_name: string;
    last_name: string;
    date_of_birth: string;
  }[]).map((row) => ({
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    dateOfBirth: row.date_of_birth,
  }));

  const guardian = guardianRow as {
    first_name: string;
    last_name: string;
    email: string;
  } | null;

  return {
    signedIn: true,
    athletes,
    guardian: guardian?.email
      ? {
          firstName: guardian.first_name,
          lastName: guardian.last_name,
          email: guardian.email,
        }
      : null,
  };
}
