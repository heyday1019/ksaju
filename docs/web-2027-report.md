# English 2027 web report

Public URL: `/2027-report`. The no-input sample and reading guide are indexable. The result uses local computation and an IANA birth time zone. No birth fields are stored or passed to payment APIs. Only a derived preview is held temporarily in the current tab during checkout. Do not log PayPal callback query strings or put analytics, ads, or third-party scripts on this report route. No changes to the Toss app.

## Preview and test checkout

Run the Next.js app; without credentials, the paid CTA is disabled. For a sandbox checkout in a test deployment or local browser:

- `WEB_REPORT_PAYMENT_MODE=sandbox`, `WEB_REPORT_USD=1.00`.
- `WEB_REPORT_ORIGIN` must exactly match the browser origin, without a path (for example `http://127.0.0.1:3197`). The return path is appended by the server.
- Set `PAYPAL_REPORT_CLIENT_ID` and `PAYPAL_REPORT_CLIENT_SECRET` from a PayPal sandbox business app. Keep them server-side in deployment environment settings. Never commit them or prefix them with `NEXT_PUBLIC_`.
- Set `WEB_REPORT_SIGNING_KEY` to a stable, randomly generated value of at least 32 characters. Use a separate signing key in live. Keep it in secure storage; rotating it invalidates existing browser receipts.
- Sign in using a PayPal sandbox buyer, approve, confirm the page returns with the report unlocked, and download the PDF. Reload and verify same-browser restoration. Refund in sandbox and verify the server no longer returns the paid text. Try canceling before approval too. If the browser cannot resume a confirmed order, use the transaction reference with support instead of paying again.

## Go-live checklist (not enabled by this code change)

1. Get written processor confirmation for selling a self-generated downloadable astrology/entertainment report, and check real guest card availability in target markets. This is not a promise of anonymous PayPal checkout.
2. Set the price to `1.00` if the appropriate digital-goods micropayment rate is approved, or decide whether to launch at `1.99` on standard fees. The API, not the browser, determines the price.
3. Publish the applicable terms (seller identity, scope, sales currency, support, refund and order restoration) and test the support process. Browser access is offered for up to one year while its cookie remains. PDF is the durable copy. Accountless cross-device recovery is not included in this MVP.
4. After explicit launch approval, set separate live credentials and signing key, `WEB_REPORT_PAYMENT_MODE=live`, `WEB_REPORT_LIVE_CONFIRMED=yes`, `WEB_REPORT_ORIGIN=https://ksaju.me` and the approved price. Perform an authorized real purchase/refund smoke test before advertising.

The paid library is returned only after a signed browser receipt is checked against both the PayPal order and capture. Receipt expiration does not issue a new charge. Already downloaded files cannot be revoked. No PayPal secrets or paid text are shipped in the public page or frontend JS. The static sample and individual preview work with all PayPal flags unset.
