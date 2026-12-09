import type { LucideIcon } from 'lucide-react';

export type Feature = Readonly<{ id: string; icon: LucideIcon; title: string; text: string }>;

/*
 * Faixa entre o hero e o resto da página.
 *
 * Antes mostrava contagens tiradas do banco (atletas, turmas, treinos). Era
 * dado interno do clube aberto para qualquer visitante, então saiu. No lugar
 * entra o que a plataforma faz pelos pais: é o que quem chega pelo Instagram
 * quer saber antes de clicar em "Ver programas", e não muda com o banco.
 *
 * Três colunas separadas por fios, texto à esquerda, como a ficha técnica de
 * um programa de jogo. No celular viram linhas com o ícone ao lado do texto.
 */
export function FeaturesBand({ features }: Readonly<{ features: readonly Feature[] }>) {
  return (
    <section className="on-dark border-b border-accent-500/20 bg-ink-950">
      <ul className="mx-auto grid max-w-6xl px-4 sm:grid-cols-3">
        {features.map(({ id, icon: Icon, title, text }, i) => (
          <li
            key={id}
            className="fx-stagger-item flex gap-5 border-t border-ink-800 py-8 first:border-t-0 sm:flex-col sm:gap-6 sm:border-l sm:border-t-0 sm:px-8 sm:py-12 sm:first:border-l-0 sm:first:pl-0 sm:last:pr-0"
            style={{ '--i': i } as React.CSSProperties}
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent-500/10 ring-1 ring-accent-500/35">
              <Icon className="size-6 text-accent-500" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-2xl font-normal uppercase leading-none tracking-[0.02em] text-ink-50">
                {title}
              </p>
              <p className="mt-2 max-w-[20rem] text-[0.95rem] leading-relaxed text-ink-300">
                {text}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
