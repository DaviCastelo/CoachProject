export type Step = Readonly<{ title: string; text: string }>;

/*
 * Três passos entre cair na página e estar inscrito.
 *
 * Existe porque não havia nada contando isso: quem chegava via Instagram via
 * um hero, fotos e um botão "Entrar" que só serve para quem já tem conta.
 *
 * Cada passo começa num fio cinza; o fio dourado (`.fx-track`) corre por
 * cima deles conforme a seção sobe, com `animation-timeline: view()`. Sem JS,
 * e quem não suporta vê a linha inteira parada, que é o estado final. O
 * número gigante vazado é só desenho: o leitor de tela já ouve a ordem pela
 * própria lista numerada.
 */
export function HowItWorks({ steps }: Readonly<{ steps: readonly Step[] }>) {
  return (
    <ol className="relative grid gap-12 md:grid-cols-3 md:gap-10">
      <span className="fx-track" aria-hidden="true" />
      {steps.map((step, i) => (
        <li
          key={step.title}
          className="fx-stagger-item relative border-t-2 border-border pt-8"
          style={{ '--i': i } as React.CSSProperties}
        >
          <span aria-hidden="true" className="landing-step-num">
            {String(i + 1).padStart(2, '0')}
          </span>
          <h3 className="mt-5 font-display text-3xl font-normal uppercase leading-none tracking-[0.02em]">
            {step.title}
          </h3>
          <p className="mt-3 max-w-[22rem] leading-relaxed text-muted-foreground">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
