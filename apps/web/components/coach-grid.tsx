import { StaticImage } from '@/components/static-image';
import { COACHES } from '@/lib/team';

/*
 * Quatro retratos recortados do pôster antigo, com nome e cargo em HTML.
 *
 * A moldura é `aspect-[2/5]` porque é a proporção em que as fotos foram
 * enquadradas no pôster original: forçar 3/4 cortaria cabeça ou tronco. E
 * `object-position` puxa para cima pelo mesmo motivo — se algo tiver que
 * sair do quadro, que seja o pé, não o rosto.
 *
 * `max-w-4xl` em vez da largura toda da seção: os retratos saem de um pôster
 * de Instagram (~130px de largura por pessoa), e cada card a 1/4 de 6xl
 * esticava isso mais de quatro vezes no desktop. Mais estreito, borra menos.
 *
 * Nome e cargo ficam DENTRO do quadro, sobre o degradê do pé da foto, como
 * figurinha de álbum: embaixo dela o card parecia legenda solta. O texto
 * mora na camada de dentro, que desfaz a inclinação, então não sai torto.
 */
export function CoachGrid({ roleLabel }: Readonly<{ roleLabel: string }>) {
  /*
   * A inclinação de 6° empurra o topo do card para a direita e o pé para a
   * esquerda em ~13% da largura dele (o card é alto, 2:5). No celular isso
   * passava da borda da tela e a página rolava para o lado. O respiro lateral,
   * em % para crescer junto com o card, guarda essa sobra: 4% com duas
   * colunas, 2% com quatro.
   */
  return (
    <ul className="grid max-w-4xl grid-cols-2 gap-4 px-[4%] md:grid-cols-4 md:gap-6 md:px-[2%]">
      {COACHES.map((coach, i) => (
        <li
          key={coach.id}
          className="fx-stagger-item fx-tilt group"
          style={{ '--i': i } as React.CSSProperties}
        >
          <div className="skew-frame relative aspect-[2/5] border-l-4 border-t-4 border-accent-500 bg-ink-900">
            <div className="skew-frame-inner absolute inset-0">
              <StaticImage
                src={coach.image}
                alt=""
                fill
                sizes="(max-width: 768px) 45vw, 22vw"
                className="object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
                <p className="text-eyebrow text-accent-500">{roleLabel}</p>
                <p
                  translate="no"
                  className="mt-1 font-display text-xl uppercase leading-none tracking-[0.03em] text-ink-50 md:text-2xl"
                >
                  {coach.name}
                </p>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
