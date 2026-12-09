/*
 * Se dá para se inscrever num programa agora.
 *
 * Usado pelo hero da página inicial para trocar "Próximo programa" por
 * "Inscrições abertas" e mandar o botão principal direto para o formulário.
 * Só diz que está aberto quando é verdade: formulário publicado, vaga
 * sobrando (ou sem limite) e dentro da janela de inscrição, se houver uma.
 */

export type RegistrationGate = Readonly<{
  /** Status do formulário ligado ao programa; null quando não há formulário. */
  formStatus: string | null;
  /** Vagas que sobram; null quando o programa não tem limite. */
  spotsLeft: number | null;
  /** `registration_opens_at` do programa (timestamptz), se definido. */
  opensAt: string | null;
  /** `registration_closes_at` do programa (timestamptz), se definido. */
  closesAt: string | null;
}>;

export function registrationOpen(gate: RegistrationGate, now: Date = new Date()): boolean {
  if (gate.formStatus !== 'published') return false;
  if (gate.spotsLeft !== null && gate.spotsLeft <= 0) return false;
  if (gate.opensAt && new Date(gate.opensAt) > now) return false;
  if (gate.closesAt && new Date(gate.closesAt) <= now) return false;
  return true;
}
