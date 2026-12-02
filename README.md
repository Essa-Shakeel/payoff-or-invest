# Pay Off Debt or Invest?

Put extra cash on the loan or into the market? Simulate both and see the break-even return.

**Live demo: [essa-shakeel.github.io/payoff-or-invest/](https://essa-shakeel.github.io/payoff-or-invest/)**

[![Pay Off Debt or Invest? screenshot](assets/preview.png)](https://essa-shakeel.github.io/payoff-or-invest/)

[![tests](https://github.com/Essa-Shakeel/payoff-or-invest/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/payoff-or-invest/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #20 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Debt.

## Features

- Simulates paying off the loan and investing the extra cash, month by month
- Shows net worth for both paths at the end of each year, in a chart and a table
- Finds the break-even return where both paths finish level, by bisection
- Adds an optional tax drag to the expected return
- Warns when the regular payment never covers the monthly interest
- Runs in your browser, with a 50 year horizon cap

## How it works

Each month, interest `balance x rate / 12` is added to the loan, then the cash is paid. Investments grow at `return / 12` a month. Net worth is invested money minus the loan. The break-even return is the rate where `net worth A = net worth B`, found by bisection.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/payoff-or-invest.git
cd payoff-or-invest
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
