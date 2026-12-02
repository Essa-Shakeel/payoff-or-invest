// UI wiring for Pay Off Debt or Invest.
import { $, readForm, onInput, money, pct, months, num, kpis, table, ready } from './ui.js';
import { lineChart } from './chart.js';
import { compare, byYear } from './calc.js';

function render() {
  const f = readForm($('#inputs'));
  const o = { balance: f.balance, loanPct: f.loanPct, payment: f.payment, extra: f.extra, returnPct: f.returnPct, dragPct: f.dragPct, years: f.years };
  const r = compare(o);
  const rows = byYear(o);
  const be = r.breakEven == null ? null : pct(r.breakEven / 100, 2);

  kpis($('#kpis'), [
    { label: 'Net worth if you pay off the loan', value: money(r.payoff, 0), tone: r.winner === 'payoff' ? 'main' : '' },
    { label: 'Net worth if you invest the extra', value: money(r.invest, 0), tone: r.winner === 'invest' ? 'main' : '' },
    { label: 'Break-even return (before tax drag)', value: be ?? 'n/a' },
    { label: 'Loan gone in, paying off', value: r.payoffMonthA == null ? 'Not within horizon' : months(r.payoffMonthA) },
  ]);

  const ahead = money(r.difference, 0);
  $('#verdict').textContent = r.warning
    || (r.winner === 'tie'
      ? `Both paths end with the same net worth after ${num(r.years)} years.`
      : r.winner === 'payoff'
        ? `Paying off the loan is ahead by ${ahead} after ${num(r.years)} years.${be ? ` Investing only wins if the return rises above ${be}.` : ''}`
        : `Investing the extra is ahead by ${ahead} after ${num(r.years)} years.${be ? ` Paying off wins if the return falls below ${be}.` : ''}`);

  table($('#table'), ['Year', 'Net worth, pay off', 'Net worth, invest', 'Ahead'],
    rows.map((x) => {
      const d = x.payoff - x.invest;
      return [num(x.year), money(x.payoff, 0), money(x.invest, 0), Math.abs(d) < 0.005 ? 'Even' : d > 0 ? 'Pay off' : 'Invest'];
    }),
    { num: [0, 1, 2] });

  lineChart($('#chart'), {
    labels: rows.map((x) => String(x.year)),
    series: [
      { name: 'Pay off the loan', data: rows.map((x) => x.payoff) },
      { name: 'Invest the extra', data: rows.map((x) => x.invest) },
    ],
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
