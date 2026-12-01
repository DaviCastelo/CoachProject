import { describe, expect, it } from 'vitest';
import { notEnded, todayIso } from './program-visibility';

describe('todayIso', () => {
  it('usa a data do fuso do clube, não a de UTC', () => {
    // 02:00 UTC do dia 2 ainda é noite do dia 1 em Nova York.
    expect(todayIso(new Date('2026-12-02T02:00:00Z'))).toBe('2026-12-01');
  });
});

describe('notEnded', () => {
  it('aceita programa sem data de fim ou que termina hoje em diante', () => {
    expect(notEnded(new Date('2026-12-01T15:00:00Z'))).toBe(
      'ends_on.is.null,ends_on.gte.2026-12-01',
    );
  });
});
