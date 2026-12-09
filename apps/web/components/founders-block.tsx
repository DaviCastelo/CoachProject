import { StaticImage } from '@/components/static-image';
import { FOUNDERS } from '@/lib/team';

/*
 * Os dois retratos já vieram recortados em elipse no pôster original, sobre
 * mármore claro. O recorte pega a caixa inteira da elipse e `rounded-[50%]`
 * na mesma proporção reconstrói exatamente aquela elipse por cima, então os
 * cantos de mármore ficam fora da máscara.
 *
 * O segundo retrato desce meio corpo em relação ao primeiro (só a partir do
 * `sm`): lado a lado na mesma altura pareciam foto de documento.
 *
 * No celular cada retrato ocupa metade da linha menos o vão, até 9rem. Com
 * largura fixa de 9rem os dois somavam 312px e, num celular de 320px, a
 * seção inteira alargava e a página rolava para o lado.
 */
export function FoundersBlock({ roleLabel }: Readonly<{ roleLabel: string }>) {
  return (
    <ul className="flex items-start justify-center gap-6 sm:gap-10">
      {FOUNDERS.map((founder, i) => (
        <li
          key={founder.id}
          className="fx-stagger-item group w-[calc(50%-0.75rem)] max-w-36 text-center sm:w-48 sm:max-w-none sm:even:mt-16"
          style={{ '--i': i } as React.CSSProperties}
        >
          <div className="relative aspect-[41/64] overflow-hidden rounded-[50%] ring-2 ring-accent-500/70 ring-offset-4 ring-offset-ink-900 transition-[transform,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_12px_40px_rgba(200,162,74,0.25)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
            <StaticImage
              src={founder.image}
              alt=""
              fill
              sizes="(max-width: 640px) 144px, 192px"
              className="object-cover"
            />
          </div>
          <p className="text-eyebrow mt-5 text-accent-500">{roleLabel}</p>
          <p
            translate="no"
            className="mt-1 font-display text-2xl uppercase leading-none tracking-[0.03em]"
          >
            {founder.name}
          </p>
        </li>
      ))}
    </ul>
  );
}
