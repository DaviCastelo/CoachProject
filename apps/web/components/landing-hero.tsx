'use client';

import { useEffect, useState } from 'react';
import { StaticImage } from '@/components/static-image';

const SLIDE_A = '/images/hero-camp-1.webp';
// Outro lance do mesmo camp, só para dar movimento: decorativa para o leitor de tela.
const SLIDE_B = '/images/hero-camp-2.webp';

type LandingHeroProps = Readonly<{
  eyebrow: string;
  /** Texto alternativo da foto principal, no idioma da página. */
  photoAlt: string;
  lead: string;
  trail: string;
  subtitle: string;
  ticker: readonly string[];
  children?: React.ReactNode;
}>;

/*
 * Hero em formato de pôster de jogo: texto encostado à esquerda, foto viva à
 * direita e as linhas da grande área desenhadas por cima dela.
 *
 * O layout antigo centralizava tudo sobre a foto escurecida por inteiro, e a
 * foto (que é o que vende o treino) virava só um fundo cinza. Agora o
 * escurecimento é um degradê da esquerda para a direita: forte atrás do
 * texto, leve onde estão as atletas.
 */
export function LandingHero({
  eyebrow,
  photoAlt,
  lead,
  trail,
  subtitle,
  ticker,
  children,
}: LandingHeroProps) {
  const loop = [...ticker, ...ticker];

  /*
   * A segunda foto só aparece aos 7 segundos do ciclo, mas estava no HTML
   * desde o primeiro byte. Como ela fica dentro da tela (escondida por
   * `opacity`, não por `display`), nem o lazy-load nativo nem o do Next a
   * seguravam: baixava junto com a primeira e disputava banda com ela.
   */
  const [showSecond, setShowSecond] = useState(false);
  useEffect(() => {
    const idle = window.requestIdleCallback;
    if (typeof idle === 'function') {
      const id = idle(() => setShowSecond(true), { timeout: 3000 });
      return () => window.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setShowSecond(true), 1500);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <section className="landing-hero landing-grain relative isolate overflow-hidden bg-ink-950">
      <div className="landing-hero-stage">
        {/* Camada só do parallax: o palco já carrega a animação de abertura e
            as fotos já carregam o Ken Burns, e uma propriedade `animation` não
            aceita dois donos. */}
        <div className="landing-hero-parallax">
          <div className="landing-hero-slide landing-hero-slide-a">
            <StaticImage
              src={SLIDE_A}
              alt={photoAlt}
              fill
              priority
              sizes="100vw"
              className="landing-hero-photo"
            />
          </div>
          {showSecond ? (
            <div className="landing-hero-slide landing-hero-slide-b">
              <StaticImage src={SLIDE_B} alt="" fill sizes="100vw" className="landing-hero-photo" />
            </div>
          ) : null}
        </div>
        <div className="hero-overlay-split absolute inset-0" />
      </div>

      {/* Grande área vista de cima: linha de fundo à direita, pequena área,
          marca do pênalti e a meia-lua. Só desenho, fica fora do leitor. */}
      <svg
        className="landing-hero-marks"
        viewBox="0 0 400 320"
        aria-hidden="true"
        preserveAspectRatio="xMaxYMid meet"
      >
        <path pathLength={1} d="M400 30 H200 V290 H400" />
        <path pathLength={1} d="M400 105 H330 V215 H400" />
        <path pathLength={1} d="M200 124 A72 72 0 0 0 200 196" />
        <circle cx="262" cy="160" r="3.2" className="landing-hero-spot" />
      </svg>

      <div className="landing-hero-body relative z-10 mx-auto flex max-w-6xl flex-col justify-end px-4 md:justify-center">
        <p className="fx-hero-in landing-eyebrow mb-5">
          <span className="landing-eyebrow-rule" aria-hidden="true" />
          {eyebrow}
        </p>

        <h1
          translate="no"
          className="font-display text-[clamp(4.5rem,16vw,11.5rem)] font-normal uppercase leading-[0.8] tracking-[0.005em] text-ink-50"
        >
          <span className="fx-hero-lead block">{lead}</span>{' '}
          <span className="fx-hero-trail block text-accent-500">{trail}</span>
        </h1>

        <div className="landing-hero-pitch mt-6" aria-hidden="true">
          <span className="landing-hero-line" />
          {/* viewBox 80x56 com a trave em y=56: a base do gol encosta na borda
              de baixo do SVG, que é a mesma linha do chão do campo. Antes
              sobravam 8 unidades por baixo e o gol flutuava acima da linha. */}
          <svg className="landing-hero-goal" viewBox="0 0 80 56">
            <g className="landing-hero-net">
              <path d="M8 6 H72 V56 H8 Z" />
              <path d="M8 19 H72 M8 31 H72 M8 44 H72 M24 6 V56 M40 6 V56 M56 6 V56" />
            </g>
            <path className="landing-hero-frame" d="M8 56 V6 H72 V56" />
          </svg>
          <span className="landing-hero-ball fx-shot">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10.2" fill="#f7f4ee" stroke="#111" strokeWidth="1.4" />
              <polygon points="12,5.2 16.2,8.2 14.6,13.4 9.4,13.4 7.8,8.2" fill="#111" />
            </svg>
          </span>
        </div>

        <p className="fx-hero-in mt-7 max-w-md text-pretty text-lg leading-relaxed text-ink-200 md:text-xl">
          {subtitle}
        </p>
        <div className="fx-hero-in mt-8">{children}</div>
      </div>

      <div
        className="landing-hero-ticker fx-ticker"
        role="group"
        tabIndex={0}
        aria-label={ticker.join(', ')}
      >
        <div className="landing-hero-ticker-track fx-ticker-track" aria-hidden="true">
          {loop.map((item, index) => (
            <span key={`${item}-${index}`} className="landing-hero-ticker-item">
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
