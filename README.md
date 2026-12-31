# Alex Frost

[Portfolio](https://frost9223.github.io/) · [GitHub profile](https://github.com/frost9223) · [Email](mailto:frost9223@icloud.com) · [Public project inquiry](https://github.com/frost9223/frost9223.github.io/issues/new?template=project-inquiry.yml)

I build Python backends and automated tests in Minneapolis. This site lets you try two small examples from my projects and explore how NorthFrost Labs approaches AI engineering.

[![Alex Frost, Python developer and test engineer](assets/images/social.png)](https://frost9223.github.io/)

## Try the examples

- [North Signal](https://frost9223.github.io/work/north-signal.html) shows why a trade count can pass while the data is wrong. Change one price by a cent and compare the results with the [Playwright test](https://github.com/frost9223/Coinbase-paper-agent/blob/main/tests/browser_smoke.py#L248-L263).
- [DevPilot AI](https://frost9223.github.io/work/devpilot.html) compares two shipping rules over 10,001 subtotals. Try the values around $50 and see the [Python regression test](https://github.com/frost9223/devpilot-ai/blob/main/tests/test_lab.py#L60-L78).

- [NorthFrost Labs](https://frost9223.github.io/work/northfrost-labs.html) connects the public governance, evaluation and release-preparation repositories to a fictional checkout review. It distinguishes offline previews from production capabilities.

The interactive examples run in your browser with fictional data. No sign-in, API keys, or transactions are involved. Public inquiries open a GitHub issue form for you to review. Please use email for private details.

## Run locally

Use Node.js 24. The site is static and needs no build step.

```sh
git clone https://github.com/frost9223/frost9223.github.io.git
cd frost9223.github.io
npm start
```

Open [the local site](http://127.0.0.1:3000). The preview server serves only the site files. GitHub Pages uses the root of the `main` branch.

## Verify changes

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm test
```

The unit tests check monetary values in integer cents and record comparisons. Playwright checks the project interactions, contact links, keyboard and touch navigation, layout at six screen widths, JavaScript fallbacks and automated accessibility rules. It starts a separate local server on port 3173. Set `CHROMIUM_PATH` to use an existing Chromium installation.

## Assets

The two screenshots come from the public [North Signal](https://github.com/frost9223/Coinbase-paper-agent) and [DevPilot AI](https://github.com/frost9223/devpilot-ai) repositories. The mountain illustration was created for this portfolio using OpenAI image generation. The site serves [Geist](assets/fonts/geist-LICENSE.txt) and [Geist Mono](assets/fonts/geist-mono-LICENSE.txt) locally under the SIL Open Font License.
