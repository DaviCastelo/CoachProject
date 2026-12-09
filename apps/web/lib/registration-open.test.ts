import { describe, expect, it } from 'vitest';
import { registrationOpen, type RegistrationGate } from './registration-open';

const now = new Date('2026-12-09T15:00:00Z');
const open: RegistrationGate = {
  formStatus: 'published',
  spotsLeft: null,
  opensAt: null,
  closesAt: null,
};

describe('registrationOpen', () => {
  it('abre com formulário publicado, sem limite de vagas e sem janela', () => {
    expect(registrationOpen(open, now)).toBe(true);
  });

  it('fecha sem formulário ou com formulário que não está publicado', () => {
    expect(registrationOpen({ ...open, formStatus: null }, now)).toBe(false);
    expect(registrationOpen({ ...open, formStatus: 'draft' }, now)).toBe(false);
  });

  it('fecha quando as vagas acabam', () => {
    expect(registrationOpen({ ...open, spotsLeft: 1 }, now)).toBe(true);
    expect(registrationOpen({ ...open, spotsLeft: 0 }, now)).toBe(false);
    // Inscrições além do limite (vaga liberada à mão) não viram "aberto".
    expect(registrationOpen({ ...open, spotsLeft: -2 }, now)).toBe(false);
  });

  it('respeita a janela de inscrição', () => {
    expect(registrationOpen({ ...open, opensAt: '2026-12-10T00:00:00Z' }, now)).toBe(false);
    expect(registrationOpen({ ...open, opensAt: '2026-12-01T00:00:00Z' }, now)).toBe(true);
    expect(registrationOpen({ ...open, closesAt: '2026-12-09T15:00:00Z' }, now)).toBe(false);
    expect(registrationOpen({ ...open, closesAt: '2026-12-18T00:00:00Z' }, now)).toBe(true);
  });
});
