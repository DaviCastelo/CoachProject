import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  className?: string;
  /** Algo para ficar na ponta direita do cabeçalho, como um link "ver todos". */
  action?: React.ReactNode;
}

/*
 * Cabeçalho das seções da landing, alinhado à esquerda como página de revista
 * esportiva: rótulo dourado com um traço na frente e o título grande embaixo.
 *
 * Substitui o cabeçalho centralizado com tracinhos dos dois lados, que fazia
 * todas as seções parecerem a mesma. A régua dourada que vinha solta em cada
 * seção (`fx-rule`) agora mora aqui dentro e se desenha na rolagem.
 */
export function SectionHeader({ eyebrow, title, className, action }: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div>
        {eyebrow ? (
          <p className="landing-eyebrow mb-3">
            <span className="landing-eyebrow-rule" aria-hidden="true" />
            {eyebrow}
          </p>
        ) : null}
        <h2 className="fx-rise-mask font-display text-5xl font-normal uppercase leading-[0.9] tracking-[0.01em] md:text-7xl">
          <span className="fx-rise text-balance">{title}</span>
        </h2>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
