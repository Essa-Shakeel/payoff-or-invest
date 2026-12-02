import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulate, compare } from '../js/calc.js';

const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Hand check: 1000 at 0% with 500 paid each month. Month 1 and 2 clear the loan, month 3 invests 500.
test('zero-rate loan paid in two months, then 500 invested', () => {
  const r = simulate({ balance: 1000, loanRate: 0, payment: 500, extra: 0, ret: 0, months: 3, extraToLoan: true });
  near(r.loan, 0);
  near(r.invested, 500);
  near(r.netWorth, 500);
  assert.equal(r.payoffMonth, 2);
});

// Hand check, 1% a month on the loan, no investment return, 100 regular and 100 extra, 2 months.
// Path A: 1010 - 200 = 810, then 810 x 1.01 = 818.10 - 200 = 618.10 owed. Nothing invested.
// Path B: 1010 - 100 = 910, then 910 x 1.01 = 919.10 - 100 = 819.10 owed. Extra 100 + 100 = 200 invested.
// Net worth: A = -618.10, B = 200 - 819.10 = -619.10. Gap = 1.00 (the interest on the extra 100 in month 1).
test('extra payment saves 1.00 of interest over two months at 1% a month', () => {
  const a = simulate({ balance: 1000, loanRate: 0.12, payment: 100, extra: 100, ret: 0, months: 2, extraToLoan: true });
  const b = simulate({ balance: 1000, loanRate: 0.12, payment: 100, extra: 100, ret: 0, months: 2, extraToLoan: false });
  near(a.netWorth, -618.10);
  near(b.netWorth, -619.10);
  near(a.netWorth - b.netWorth, 1.0);
});

// Hand check: no loan, 500 a month invested at 5%/12 for 12 months (end of month).
// FV = 500 x ((1 + 0.05/12)^12 - 1) / (0.05/12) = 500 x 12.27885 = 6139.43. Both paths are identical.
test('no loan: both paths invest the same 500 a month, result is a tie', () => {
  const r = compare({ balance: 0, loanPct: 6.9, payment: 300, extra: 200, returnPct: 5, dragPct: 0, years: 1 });
  near(r.payoff, 6139.43, 0.5);
  near(r.invest, 6139.43, 0.5);
  assert.equal(r.winner, 'tie');
  assert.equal(r.breakEven, null);
  assert.equal(r.payoffMonthA, 0);
});

test('return below the loan rate: paying off the loan wins', () => {
  const r = compare({ balance: 20000, loanPct: 6.9, payment: 400, extra: 200, returnPct: 3, dragPct: 0, years: 10 });
  assert.equal(r.winner, 'payoff');
  assert.ok(r.payoff > r.invest);
});

test('return above the loan rate: investing wins, break-even sits between the two', () => {
  const r = compare({ balance: 20000, loanPct: 6.9, payment: 400, extra: 200, returnPct: 10, dragPct: 0, years: 10 });
  assert.equal(r.winner, 'invest');
  assert.ok(r.breakEven > 3 && r.breakEven < 10, `break-even ${r.breakEven}`);
});

test('payment that does not cover monthly interest is flagged, and nothing is NaN', () => {
  const r = compare({ balance: 10000, loanPct: 12, payment: 50, extra: 0, returnPct: 5, dragPct: 0, years: 1 });
  assert.ok(r.warning.length > 0);
  for (const v of [r.payoff, r.invest, r.difference]) assert.ok(Number.isFinite(v));
});

test('all zeros give zero net worth and no NaN', () => {
  const r = compare({ balance: 0, loanPct: 0, payment: 0, extra: 0, returnPct: 0, dragPct: 0, years: 1 });
  near(r.payoff, 0);
  near(r.invest, 0);
  assert.equal(r.winner, 'tie');
});
