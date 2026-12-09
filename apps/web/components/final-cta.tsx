import { StaticImage } from '@/components/static-image';

/*
 * A página terminava num botão de contorno pequeno, com a última coisa dita
 * ao visitante sendo "ver todos os programas". Agora termina num painel de
 * largura cheia: quem rolou até o fim é quem está mais perto de se inscrever.
 *
 * Mesma linguagem do hero (texto à esquerda, foto viva à direita), para a
 * página abrir e fechar com a mesma cara.
 */
export function FinalCta({
  title,
  subtitle,
  children,
}: Readonly<{ title: string; subtitle: string; children: React.ReactNode }>) {
  return (
    <section className="on-dark fx-cut-top landing-grain relative isolate overflow-hidden bg-ink-950">
      <StaticImage
        src="/images/gallery-1.webp"
        alt=""
        fill
        sizes="100vw"
        className="fx-cta-photo object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/85 to-ink-950/55 md:bg-gradient-to-r md:from-ink-950 md:via-ink-950/80 md:to-ink-950/30"
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 pb-20 pt-28 md:pb-32 md:pt-40">
        <h2 className="fx-rise-mask font-display text-6xl font-normal uppercase leading-[0.85] tracking-[0.01em] text-ink-50 md:text-8xl lg:text-9xl">
          <span className="fx-rise text-balance">{title}</span>
        </h2>
        <p className="max-w-md text-pretty text-lg leading-relaxed text-ink-200">{subtitle}</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">{children}</div>
      </div>
    </section>
  );
}
