// Pay off a loan faster, or invest the extra cash? Month-by-month simulation of both paths.
// Pure math, unit-tested in Node. Both paths put the same total cash into the plan each month.
import { bisect, clamp } from './fin.js';

/**
 * One path, month by month. Interest accrues on the loan first, then the month's cash is paid.
 * extraToLoan: true = payment + extra go to the loan until it is gone (Path A).
 * false = only the regular payment goes to the loan (Path B). Once the loan is gone, every
 * dollar of cash that is not needed for the loan is invested (both paths).
 * loanRate and ret are annual fractions (0.069 = 6.9%), compounded monthly.
 */
export function simulate({ balance, loanRate, payment, extra, ret, months, extraToLoan }) {
  const i = loanRate / 12;
  const g = ret / 12;
  let bal = balance;
  let inv = 0;
  let payoffMonth = balance > 0 ? null : 0;
  for (let m = 1; m <= months; m++) {
    bal *= 1 + i;
    const cash = payment + extra;
    const toLoan = Math.min(extraToLoan ? cash : payment, bal);
    bal -= toLoan;
    inv = inv * (1 + g) + (cash - toLoan);
    if (payoffMonth === null && bal < 1e-9) payoffMonth = m;
  }
  return { loan: bal, invested: inv, netWorth: inv - bal, payoffMonth };
}

/** Net worth of both paths at the end of each year, for the chart and table. */
export function byYear(o) {
  const n = Math.round(clamp(Number(o.years) || 1, 1, 50));
  return Array.from({ length: n }, (_, i) => {
    const c = compare({ ...o, years: i + 1 });
    return { year: i + 1, payoff: c.payoff, invest: c.invest };
  });
}

/**
 * Compare paying the loan (A) with investing the extra (B) over a horizon.
 * Inputs are percents as typed (6.9 = 6.9%). Tax drag is percentage points taken off the yearly return.
 * breakEven is the gross return (before drag) at which both paths finish with the same net worth.
 */
export function compare(o) {
  const balance = Math.max(0, Number(o.balance) || 0);
  const loanRate = Math.max(0, Number(o.loanPct) || 0) / 100;
  const payment = Math.max(0, Number(o.payment) || 0);
  const extra = Math.max(0, Number(o.extra) || 0);
  const months = Math.round(clamp(Number(o.years) || 1, 1, 50) * 12); // cap: 600 months, as for every debt sim
  const drag = Math.max(0, Number(o.dragPct) || 0);
  const ret = ((Number(o.returnPct) || 0) - drag) / 100;
  const base = { balance, loanRate, payment, extra, months };

  const a = simulate({ ...base, ret, extraToLoan: true });
  const b = simulate({ ...base, ret, extraToLoan: false });
  const gap = (r) =>
    simulate({ ...base, ret: r, extraToLoan: true }).netWorth - simulate({ ...base, ret: r, extraToLoan: false }).netWorth;
  const net = bisect(gap, -0.2, 0.5); // net annual return where the gap is zero
  const diff = a.netWorth - b.netWorth;
  const winner = Math.abs(diff) < 0.005 ? 'tie' : diff > 0 ? 'payoff' : 'invest';

  return {
    payoff: a.netWorth,
    invest: b.netWorth,
    difference: Math.abs(diff),
    winner,
    payoffMonthA: a.payoffMonth,
    payoffMonthB: b.payoffMonth,
    breakEven: balance > 0 && Number.isFinite(net) ? net * 100 + drag : null,
    warning: balance > 0 && payment <= balance * loanRate / 12
      ? 'The regular payment does not cover the monthly interest, so the loan does not shrink on Path B.'
      : '',
    years: months / 12,
  };
}
