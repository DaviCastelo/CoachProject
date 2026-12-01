import type { LucideIcon } from 'lucide-react';

export type Feature = Readonly<{ id: string; icon: LucideIcon; title: string; text: string }>;

/*
 * Faixa entre o hero e o resto da página.
 *
 * Antes mostrava contagens tiradas do banco (atletas, turmas, treinos). Era
 * dado interno do clube aberto para qualquer visitante, então saiu. No lugar
 * entra o que a plataforma faz pelos pais: é o que quem chega pelo Instagram
 * quer saber antes de clicar em "Ver programas", e não muda com o banco.
 */
export function FeaturesBand({ features }: Readonly<{ features: readonly Feature[] }>) {
  return (
    <section className="on-dark border-y border-accent-500/25 bg-ink-900">
      <ul className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 md:py-12">
        {features.map(({ id, icon: Icon, title, text }, i) => (
          <li
            key={id}
            className="fx-stagger-item flex flex-col items-center gap-2 text-center"
            style={{ '--i': i } as React.CSSProperties}
          >
            <Icon className="size-8 text-accent-500" strokeWidth={1.75} aria-hidden="true" />
            <p className="font-display text-xl uppercase leading-tight tracking-wide text-ink-50">
              {title}
            </p>
            <p className="max-w-[16rem] text-sm text-ink-300">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
