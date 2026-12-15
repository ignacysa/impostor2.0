// T17 (startRound part), T19–T28, T30, T31: docs/plan/02-logika.md, section 5 ("Start rundy", "Karty", "Hasła").
import { describe, expect, it } from 'vitest';
import { createSeededRng } from '../random';
import {
  assignRoles,
  canReveal,
  cardFor,
  cardsRemaining,
  revealCard,
  startRound,
  startVoting,
  type StartRoundInput,
} from '../round';
import { beginVoting, play, reveal } from '../session';
import type { DrawRound, PlayerId, Role, Round, Session, UsedWords } from '../types';
import { currentVoter } from '../voting';
import { BANK, EMPTY, KR, ONE, onlyCategories, pid, S, ZW } from './fixtures';
import { deepFreeze, seq } from './helpers';
import { codeOf, drawRound, ids, noRng, roundOf, sessionWith, votingRound } from './scenarios';

const inputOf = (s: Session, usedWords: UsedWords = s.usedWords): StartRoundInput =>
  deepFreeze({ players: s.players, settings: s.settings, bank: BANK, usedWords });

function countRoles(round: Round): Record<Role, number> {
  const counts = { player: 0, impostor: 0, jester: 0, chaos: 0 };
  for (const id of round.order) {
    counts[round.roles[id] as Role] += 1;
  }
  return counts;
}

describe('round.ts: start', () => {
  it('T17 (startRound): blockers are checked in order and before any RNG use', () => {
    const none = onlyCategories(EMPTY);
    expect(codeOf(() => startRound(inputOf(S(2, { disabledCategoryIds: none })), noRng))).toBe('notEnoughPlayers');
    expect(codeOf(() => startRound(inputOf(S(3, { disabledCategoryIds: none })), noRng))).toBe('noCategories');
  });

  it('T19: the same session and seed give deeply equal rounds and usedWords', () => {
    const s = S(7, { impostorCount: 3, jester: true, chaos: true });
    const before = structuredClone(s);
    const first = play(s, BANK, createSeededRng(123));
    const second = play(s, BANK, createSeededRng(123));
    expect(first.round).toStrictEqual(second.round);
    expect(first.usedWords).toStrictEqual(second.usedWords);
    expect(first.round).not.toBe(second.round);
    expect(s).toStrictEqual(before);
  });

  it('T20: exact role counts in every round, also with 40 players', () => {
    const rng = createSeededRng(1);
    const seven = S(7, { impostorCount: 3, jester: true });
    for (let i = 0; i < 200; i += 1) {
      const round = roundOf(play(seven, BANK, rng));
      expect(countRoles(round)).toEqual({ impostor: 3, jester: 1, player: 3, chaos: 0 });
      expect(round.order).toEqual(seven.players.map((p) => p.id));
    }
    const forty = roundOf(play(S(40, { impostorCount: 19, jester: true }), BANK, rng));
    expect(countRoles(forty)).toEqual({ impostor: 19, jester: 1, player: 20, chaos: 0 });
  });

  it('T21: the RNG consumption order is category, word, shuffle', () => {
    const s = S(3, { jester: true, disabledCategoryIds: onlyCategories(ZW) });
    const rng = seq(0, 0, 2, 1);
    expect(play(s, BANK, rng).round).toStrictEqual({
      phase: 'draw',
      categoryId: ZW,
      word: 'Kot',
      chaos: false,
      impostorCount: 1,
      order: ids('abc'),
      roles: { a: 'impostor', b: 'jester', c: 'player' },
      seen: [],
    });
    expect(rng.remaining()).toBe(0);

    const other = seq(0, 0, 0, 0);
    expect(roundOf(play(s, BANK, other)).roles).toEqual({ a: 'player', b: 'impostor', c: 'jester' });
    expect(other.remaining()).toBe(0);
  });

  it('T21 (extra): value #1 picks the category and value #2 the word', () => {
    const { round, usedWords } = startRound(inputOf(S(3), deepFreeze({ [ZW]: ['Lis'] })), seq(1, 1, 0, 0));
    expect([round.categoryId, round.word]).toEqual([KR, 'Chile']);
    expect(usedWords).toEqual({ [ZW]: ['Lis'], [KR]: ['Chile'] });
  });

  it('T22: a damaged impostorCount is clamped again at round start', () => {
    const { round } = startRound(inputOf(S(4, { impostorCount: 5 })), createSeededRng(22));
    expect(round.impostorCount).toBe(1);
    expect(countRoles(round).impostor).toBe(1);
  });

  it('T23: Chaos overrides the Jester and consumes no shuffle values', () => {
    const s = S(3, { jester: true, chaos: true });
    const chaosRng = seq(0, 0, 0);
    const chaos = play(s, BANK, chaosRng);
    expect(roundOf(chaos).chaos).toBe(true);
    expect(roundOf(chaos).roles).toEqual({ a: 'chaos', b: 'chaos', c: 'chaos' });
    expect(chaosRng.remaining()).toBe(0);
    // The word is drawn and used in Chaos rounds too.
    expect(chaos.usedWords).toEqual({ [ZW]: ['Kot'] });

    const regularRng = seq(0, 0, 1, 2, 1);
    const regular = roundOf(play(s, BANK, regularRng));
    expect(regular.chaos).toBe(false);
    expect(regular.roles).toEqual({ a: 'impostor', b: 'jester', c: 'player' });
    expect(regularRng.remaining()).toBe(0);
  });

  it('T24 (statistical): role frequencies per player', () => {
    const rng = createSeededRng(2026);
    const order = deepFreeze(ids('abcdef'));
    const runs = 60_000;
    const counts = new Map<string, number>();
    for (let i = 0; i < runs; i += 1) {
      const roles = assignRoles(rng, order, 2, true);
      for (const id of order) {
        const key = `${id}:${roles[id]}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    const share = (id: PlayerId, role: Role): number => (counts.get(`${id}:${role}`) ?? 0) / runs;
    for (const id of order) {
      expect(Math.abs(share(id, 'impostor') - 1 / 3), id).toBeLessThanOrEqual(0.01);
      expect(Math.abs(share(id, 'jester') - 1 / 6), id).toBeLessThanOrEqual(0.008);
      expect(Math.abs(share(id, 'player') - 1 / 2), id).toBeLessThanOrEqual(0.01);
    }
  });

  it('T24 (statistical): Chaos happens in 1/5 of rounds when enabled and never when disabled', () => {
    const rng = createSeededRng(99);
    const chaosRounds = (input: StartRoundInput, runs: number): number => {
      let count = 0;
      for (let i = 0; i < runs; i += 1) {
        if (startRound(input, rng).round.chaos) count += 1;
      }
      return count;
    };
    const enabled = chaosRounds(inputOf(S(6, { impostorCount: 2, jester: true, chaos: true })), 20_000);
    expect(Math.abs(enabled / 20_000 - 0.2)).toBeLessThanOrEqual(0.015);
    expect(chaosRounds(inputOf(S(6, { impostorCount: 2, jester: true })), 2_000)).toBe(0);
  });
});

describe('round.ts: cards', () => {
  it('T25: a card can be revealed only once', () => {
    const s = sessionWith(drawRound({ players: 3 }));
    const before = roundOf(s) as DrawRound;
    expect(canReveal(before, pid('a'))).toBe(true);
    expect(cardsRemaining(before)).toBe(3);

    const once = deepFreeze(reveal(s, pid('a')));
    const after = roundOf(once) as DrawRound;
    expect(after.seen).toEqual(['a']);
    expect(cardsRemaining(after)).toBe(2);
    expect(canReveal(after, pid('a'))).toBe(false);
    expect(canReveal(after, pid('b'))).toBe(true);
    expect(codeOf(() => reveal(once, pid('a')))).toBe('cardAlreadySeen');
    expect(after.seen).toEqual(['a']);
  });

  it('T25 (extra): unknown players and other phases', () => {
    const draw = drawRound({ players: 3 });
    expect(canReveal(draw, pid('z'))).toBe(false);
    expect(codeOf(() => revealCard(draw, pid('z')))).toBe('unknownPlayer');
    // The types forbid it, but a round from storage is unchecked JSON.
    const voting = votingRound({ players: 3 }) as unknown as DrawRound;
    expect(codeOf(() => revealCard(voting, pid('a')))).toBe('wrongPhase');
    expect(canReveal({ ...voting, seen: [] }, pid('a'))).toBe(false);
    expect(codeOf(() => startVoting(voting))).toBe('wrongPhase');
  });

  it('T26: Impostor and Chaos cards are identical; Player and Jester see the word', () => {
    const regular = drawRound({ players: 3, impostors: 'a', jester: 'b' });
    const chaos = drawRound({ players: 3, chaos: true });
    expect(cardFor(regular, pid('a'))).toStrictEqual({ kind: 'impostor', categoryId: ZW });
    expect(cardFor(chaos, pid('a'))).toStrictEqual({ kind: 'impostor', categoryId: ZW });
    expect(cardFor(regular, pid('b'))).toStrictEqual({ kind: 'word', role: 'jester', categoryId: ZW, word: 'Kot' });
    expect(cardFor(regular, pid('c'))).toStrictEqual({ kind: 'word', role: 'player', categoryId: ZW, word: 'Kot' });
    expect(codeOf(() => cardFor(regular, pid('z')))).toBe('unknownPlayer');
  });

  it('T27: voting begins only after every card has been seen', () => {
    const s = sessionWith(drawRound({ players: 3 }, 'ba'));
    expect(codeOf(() => beginVoting(s))).toBe('cardsNotSeen');
    const voting = roundOf(beginVoting(deepFreeze(reveal(s, pid('c')))));
    expect(voting).toStrictEqual(votingRound({ players: 3 }));
    expect(voting.phase === 'voting' && currentVoter(voting)).toBe('a');
  });
});

describe('round.ts: words across rounds', () => {
  /** Starts `count` rounds, carrying usedWords over. */
  function runRounds(s: Session, seed: number, count: number): { rounds: DrawRound[]; usedWords: UsedWords } {
    const rng = createSeededRng(seed);
    const rounds: DrawRound[] = [];
    let usedWords = s.usedWords;
    for (let i = 0; i < count; i += 1) {
      const started = startRound(inputOf(s, usedWords), rng);
      rounds.push(started.round);
      usedWords = started.usedWords;
    }
    return { rounds, usedWords };
  }

  it('T28 (startRound): 5 rounds with only zw give 5 different words, recorded in draw order', () => {
    const { rounds, usedWords } = runRounds(S(3, { disabledCategoryIds: onlyCategories(ZW) }), 28, 5);
    const words = rounds.map((round) => round.word);
    expect(new Set(words).size).toBe(5);
    expect(usedWords).toEqual({ [ZW]: words });
  });

  it('T30 (startRound): a category with a single word gives it in every round', () => {
    const { rounds, usedWords } = runRounds(S(3, { disabledCategoryIds: onlyCategories(ONE) }), 30, 3);
    expect(rounds.map((round) => round.word)).toEqual(['Jedyne', 'Jedyne', 'Jedyne']);
    expect(usedWords).toEqual({ [ONE]: ['Jedyne'] });
  });

  it('T31 (startRound, statistical): categories are equally likely regardless of their size', () => {
    const { rounds } = runRounds(S(3, { disabledCategoryIds: onlyCategories(ZW, KR) }), 5, 20_000);
    const zwShare = rounds.filter((round) => round.categoryId === ZW).length / rounds.length;
    expect(rounds.every((round) => round.categoryId === ZW || round.categoryId === KR)).toBe(true);
    expect(Math.abs(zwShare - 0.5)).toBeLessThanOrEqual(0.015);
  });
});
