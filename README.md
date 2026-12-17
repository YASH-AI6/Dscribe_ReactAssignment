# Dflow · Payments that just flow

A payment gateway UI built with React and TypeScript. It simulates the full payment lifecycle (validation, processing, success, failure, timeout and retry) **without any third-party payment SDK**.

> **Demo mode:** no real money is charged, and card details never leave the browser.

**Live Demo:** [dscribe-react-assignment.vercel.app](https://dscribe-react-assignment.vercel.app/)

---

## Features

- **Real-time validation** for each field. An error shows after you leave a field, then updates as you type. **Pay** stays disabled until the whole form is valid.
- **Card handling:** numbers are spaced automatically, the brand is detected (Visa, Mastercard, Amex) and checked with the Luhn algorithm. Expired dates are rejected, and the CVV must be 3 digits (4 for Amex).
- **INR and USD**, with locale-aware formatting (₹1,50,000.00 / $1,500.00).
- **Live card preview** that changes colour with the brand and flips in 3D while the CVV field is focused.
- **Mock gateway** with realistic outcomes and a **6-second frontend timeout** built on `AbortController`.
- **Retry with idempotency:** every attempt reuses the same transaction ID. There are at most 3 attempts, and the screen shows "Attempt N of 3".
- **Separate Success, Failed and Timeout screens.** A network error is worded differently from a bank decline.
- **Persistent transaction history** in `localStorage`, with a details dialog. It survives a refresh, and a retry updates the existing entry instead of adding a duplicate.
- **Dark mode** that follows the system until you choose a theme, then remembers your choice.
- **Scroll storytelling:** the hero card makes one full 3D turn as you scroll, a "How it works" timeline draws itself, and outcome cards count up to the real gateway odds.
- **Interactive 3D card:** the preview tilts toward the pointer with a light sheen, and the test cards can be picked to fill the form.
- **Accessible:** visible labels, `aria-describedby` errors, focus management, live regions, a focus-trapped dialog and full keyboard support.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React 19 + Vite |
| Language | TypeScript (strict, no `any`) |
| State | Redux Toolkit |
| Styling | Tailwind CSS v4 with design tokens |
| Tests | Vitest + React Testing Library |
| Fonts | Plus Jakarta Sans, Inter, JetBrains Mono (self-hosted via Fontsource) |

## Getting started

Requires **Node.js 20+**.

```bash
git clone https://github.com/YASH-AI6/Dscribe_ReactAssignment.git
cd Dscribe_ReactAssignment
npm install
npm run dev          # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type check and production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript check only |
| `npm test` | Run all tests once |
| `npm run test:watch` | Run tests in watch mode |

## Test cards

Use any **future** expiry date and any name.

| Brand | Number | CVV |
| --- | --- | --- |
| Visa | `4242 4242 4242 4242` | any 3 digits |
| Mastercard | `5555 5555 5555 4444` | any 3 digits |
| Amex | `3782 822463 10005` | any 4 digits |

The checkout also lists these cards: pick one to fill in the card number.

## How the mock gateway behaves

| Outcome | Chance | Gateway delay | What you see |
| --- | --- | --- | --- |
| Success | 60% | ~2 s | Success screen |
| Failed (e.g. "Insufficient funds") | 25% | ~2 s | Failed screen with the reason |
| Slow response | 15% | 8 s | Timeout screen at **6 s**, when the frontend aborts |

Other behaviour:

- After 3 s of processing, the screen says the payment is taking longer than usual.
- **Offline at submit:** a notice appears and no attempt is used.
- **Connection lost mid-request:** shown as a connection problem, not as a decline.
- **Refresh during processing:** that history entry is marked as timed out on reload, because we can't know what the bank did.

### How each outcome is decided and shown

**1. The gateway picks an outcome** (`services/mockGateway.ts`). `mockGateway(payload, signal)` draws one random number `roll` between 0 and 1 and sets a timer:

| `roll` | Result | Timer |
| --- | --- | --- |
| `< 0.60` | `{ status: 'success' }` | 2 s |
| `0.60` to `< 0.85` | `{ status: 'failed', reason }`, with a random reason from `FAILURE_REASONS` | 2 s |
| `>= 0.85` | Would succeed, but too late | 8 s |

If the `AbortSignal` fires first, the gateway clears its timer and rejects with an `AbortError`, the same way `fetch` does.

**2. The frontend sets a deadline** (`services/paymentApi.ts`). `sendPayment` creates an `AbortController` and aborts it with its own reason:

- `'timeout'` after 6 s (`PAYMENT_TIMEOUT_MS`), so the 8 s slow response always loses;
- `'offline'` if the browser fires an `offline` event during the request.

It then maps every result to one typed `PaymentOutcome` and **never throws**:

| What happened | `PaymentOutcome` |
| --- | --- |
| Gateway answered success | `{ kind: 'success' }` |
| Gateway answered failed | `{ kind: 'failed', reason }` (a bank decline) |
| Aborted with `'timeout'` | `{ kind: 'timeout', message }` |
| Aborted with `'offline'` | `{ kind: 'network', message }` (connection problem) |
| Any other error | `{ kind: 'network', message: 'Something went wrong…' }` (the raw error is never shown) |

**3. The store records it** (`store/paymentSlice.ts`). The `submitPayment` thunk dispatches `attemptSettled({ outcome })`. The reducer sets:

- `status: 'success'` for `success`;
- `status: 'failed'` with `failureKind: 'gateway'` for `failed`;
- `status: 'failed'` with `failureKind: 'network'` for `network`;
- `status: 'timeout'` for `timeout`.

`historySlice` handles the same action and updates the same history entry.

**4. The UI shows it** (`components/status/StatusScreen.tsx`). `StatusScreen` switches on `status`:

- `SuccessView`: a green tick that draws itself.
- `FailedView`: a red cross. It reads `failureKind` to choose its words: "Payment failed — The bank declined this payment: *reason*" for `gateway`, or "Connection problem" for `network`.
- `TimeoutView`: a clock icon and the timeout message.

Failed and Timeout both show **Retry** while `attempt < 3` (`selectCanRetry`). Focus moves to the result heading, and a `role="status"` live region announces it.

## Architecture

```text
src/
  App.tsx      Page layout only: header, hero and the three sections
  main.tsx     Root render, Redux Provider, fonts and global styles
  components/
    layout/    Header, Hero, HeroCard, HowItWorks, OutcomeCard,
               FlowBackground, ScrollProgress, Logo, Footer, ThemeToggle
    payment/   Checkout, PaymentForm, CardInput, ExpiryInput, CvvInput,
               AmountInput, CardPreview, CardShell, CardFront, CardBack,
               CardBadge, TestCards
    status/    StatusScreen, ProcessingView, SuccessView, FailedView,
               TimeoutView, RetryActions, PaymentReceipt, StatusIcon
    history/   TransactionHistory, TransactionItem, TransactionDetails, StatusPill
    ui/        Button, Field, Modal, DemoBadge, Reveal, SectionHeading
  hooks/       usePaymentForm, usePayment, useTheme, useScrollLinked,
               useInView, useCountUp, useTypedValue, usePrefersReducedMotion
  services/    mockGateway, paymentApi, historyStorage
  store/       index, paymentSlice, historySlice, uiSlice, hooks
  utils/       validation, formatters, cardType, card3d, storage, errors, constants
  types/       payment.ts (all shared domain types)
  test/        test setup and the renderWithStore helper
```

**The rule followed throughout:** JSX contains no business logic.

- Validation and formatting are pure functions in `utils/`.
- Side effects (the gateway, timeouts and storage) live in `services/`.
- Components get their state and actions from hooks.

### Payment lifecycle

```text
Idle -> Processing -> Success
                   -> Failed  -> Retry (attempts < 3) -> Processing
                   -> Timeout -> Retry (attempts < 3) -> Processing
```

1. `usePayment().pay(values)` dispatches the `submitPayment` thunk.
2. The thunk blocks a double submit (nothing runs while `status === 'processing'`) and checks the connection. On a new payment it creates the ID with `crypto.randomUUID()`; on a retry it reuses the existing ID. It then dispatches `attemptStarted`.
3. `paymentApi.sendPayment` starts a 6-second `AbortController` and calls `mockGateway(payload, signal)`. Every result comes back as a typed `PaymentOutcome`: `success`, `failed`, `timeout` or `network`. It never throws, and raw errors never reach the UI.
4. `attemptSettled` updates the payment state. `historySlice` listens to the same two actions, and a listener middleware saves history to `localStorage`.

### Why Redux Toolkit

- **Predictable transitions:** the lifecycle is a small state machine, and reducers make every transition explicit and testable.
- **One source of truth:** history is not managed separately. It reacts to the same `attemptStarted` and `attemptSettled` actions as the payment state, so the two can never get out of sync.
- **Guards in one place:** the thunk reads current state through `getState()` to block double submits and enforce the retry limit. This works even if the UI misses a case, such as Enter or a double-clicked Retry.
- **Testable side effects:** the gateway, ID generator, clock and online check are injected through the thunk's extra argument, so tests run the real store with fake dependencies.
- **Shared state** such as the theme, history and the current payment is read by components far apart in the tree, without prop drilling.

Form field values and touched flags stay in local `useState`: they belong to the form alone.

## Security and privacy

- The card number, CVV and expiry are **never** stored in Redux or `localStorage`. Retry resends them from a `useRef` that lives in memory only. Tests check that none of these values appear in the serialised store or in storage.
- History keeps only the brand, the last 4 digits, the cardholder name, the amount, the status and timestamps.
- Stored history is treated as untrusted. Each entry is validated and rebuilt field by field, so corrupt, tampered or unavailable storage cannot crash the app or inject extra fields.

## Accessibility

- Every input has a visible label. Errors are linked with `aria-describedby` and `aria-invalid`, and they show an icon and text, not colour alone.
- Focus moves to the result heading after every status change, and back to the first field on **New payment**.
- Processing and result messages are announced through a `role="status"` live region.
- The transaction dialog traps focus, closes on Escape and returns focus to the row that opened it.
- There is a skip link, visible focus rings, and touch targets of at least 44px.
- With `prefers-reduced-motion`, animations and the card flip are switched off.
- Colour contrast meets WCAG AA in both themes. Text on the accent button is about 6.3:1.

## Testing

**144 tests in 18 files** cover:

- **Utilities:** Luhn, brand detection, every validation rule, and the formatters.
- **Gateway timing**, using fake timers: about 2 s and 8 s responses, the 60/25/15 bucket edges, and abort cleanup.
- **The 6-second timeout**, and network errors versus declines.
- **The thunk:** retry limit, same ID on every attempt, double-submit guard, and offline at submit.
- **History:** persistence, deduplication, corrupt or unavailable storage, and recovery after a refresh.
- **Components:** real-time errors, `aria-describedby`, the live card preview and its flip, pickable test cards, the dialog focus trap, and the theme toggle.
- **End-to-end flows** through the real store and gateway: keyboard-only payment, the 6-second timeout, and a decline followed by a successful retry.

```bash
npm test
```

## Assumptions

- Amex uses 15 digits grouped 4-6-5, although the assignment describes groups of 4.
- Only Visa (16 digits), Mastercard (51-55 and 2221-2720) and Amex are accepted.
- The Luhn check goes beyond what the assignment asks for.
- "Maximum 3 attempts" includes the first attempt.
- The amount limit (₹/$10,00,000, up to 2 decimals) and the name rules (2-50 letters, spaces, `.`, `'`, `-`) are our own choices.
- Expiry dates more than 20 years ahead are rejected as likely typos.
- Losing the connection mid-request uses up that attempt, because the request was already sent. Being offline at submit does not use an attempt.
- History keeps the latest 50 transactions.

## Known limitations

- The gateway is simulated in the browser; there is no real backend.
- History is stored per browser and is not synced across devices.
- Transaction IDs are generated on the client. A real system would have the server issue or confirm them, so that retries are idempotent end to end.

## Deployment

Live at **https://dscribe-react-assignment.vercel.app/**.

The app is deployed on Vercel from the `main` branch: framework preset **Vite**, build command `npm run build`, output directory `dist`. No environment variables are needed. Every push to `main` triggers a new deployment.
