# PRD: Dflow Payment Gateway

> *Payments that just flow.*

## 1. Overview

A payment gateway UI in React that simulates the full payment lifecycle, with **no third-party payment SDK**. The design is original, borrowing Razorpay's compact checkout and Stripe's clean typography.

**Goals**

- Meet every requirement in the React.js Intern assignment.
- Show clean component design and strong handling of payment edge cases.
- Deliver a polished, accessible experience at 375px and 1280px.
- Ship a public GitHub repository, a live deployment and a clear README.

**Non-goals:** real payments, real card processing, a real backend, user accounts, server-side storage.

**Stack**

| Area | Choice | Reason |
| --- | --- | --- |
| Framework | React with Vite | Fast setup, simple static deployment |
| Language | TypeScript, strict mode | Typed data structures, no `any` |
| State | Redux Toolkit | Predictable lifecycle transitions; thunks can block duplicate submits |
| Styling | Tailwind CSS | Consistent tokens, easy dark mode |
| Gateway | Frontend mock service | One deployment, same required behaviour |
| Tests | Vitest, React Testing Library | Validation, gateway and retry logic |

## 2. User flow and screens

One scrolling page.

1. **Landing hero:** Dflow logo, headline "Payments that just flow.", original background artwork, "Try the checkout" button, theme toggle.
2. **Checkout:** form beside a live card preview on desktop, stacked on mobile.
3. **Processing:** spinner and status message, form locked.
4. **Result:** distinct Success, Failed and Timeout screens with amount, transaction ID and next action.
5. **Transaction history:** ID, amount, status, timestamp.
6. **Transaction details:** dialog opened from a history row.

A "Demo mode, no real money is charged" label and a list of test cards stay visible on the checkout.

## 3. Functional requirements

### 3.1 Payment form

All fields validate in real time. Errors appear **per field** on blur, then update as the user types, never all at once on submit. The Pay button stays disabled until the form is fully valid.

| Field | Behaviour | Validation |
| --- | --- | --- |
| Cardholder name | Free text | Required, 2 to 50 characters; letters, spaces, dot, apostrophe, hyphen |
| Card number | Auto-spaced, brand badge | Supported brand, correct length, Luhn check |
| Expiry | Auto-formats to MM/YY | Month 01 to 12; not in the past; valid through month end |
| CVV | Numeric, masked | 3 digits; 4 for Amex |
| Amount | Currency selector: INR, USD | Above 0, up to 2 decimals, maximum 10,00,000 |

### 3.2 Card type detection

| Brand | Starts with | Length | Grouping |
| --- | --- | --- | --- |
| Visa | 4 | 16 | 4-4-4-4 |
| Mastercard | 51-55 or 2221-2720 | 16 | 4-4-4-4 |
| Amex | 34 or 37 | 15 | 4-6-5 |

### 3.3 Live card preview

- Shows number, cardholder name, expiry and brand as the user types.
- Flips in 3D while CVV is focused; CVV shows as dots.
- No animation when the user prefers reduced motion.

### 3.4 Transaction history

- Stores ID, amount, currency, status, timestamps, attempt count, failure reason, card brand, last 4 digits, cardholder name.
- Persists in `localStorage` and survives refresh.
- **Never** stores the full card number, CVV or expiry.

## 4. Gateway, lifecycle and retry

```text
Idle -> Processing -> Success
                   -> Failed  -> retry (attempts < 3) -> Processing
                   -> Timeout -> retry (attempts < 3) -> Processing
```

`services/mockGateway.ts` accepts a payload and an `AbortSignal`, returns a Promise, uses `setTimeout` and clears it on abort.

| Outcome | Chance | Gateway delay | User sees |
| --- | --- | --- | --- |
| Success | 60% | about 2 s | Success screen |
| Failed, with reason such as "Insufficient funds" | 25% | about 2 s | Failed screen with reason |
| Slow response | 15% | 8 s | Timeout screen at 6 s, when the frontend aborts |

**Retry and idempotency**

- `crypto.randomUUID()` creates the transaction ID before the first attempt.
- Every retry sends the same ID and updates the same history entry.
- Show the count, for example "Attempt 2 of 3".
- After 3 failed or timed-out attempts, disable retry and show a final failure message.
- "New payment" starts a new transaction ID.

**Edge cases**

- Double submit is blocked by the disabled button and by a check in the store.
- Offline at submit: show a network message; no attempt is used.
- A network error during a request is shown separately from a gateway failure.
- After 3 s of processing, show a "taking longer than usual" note.
- Refresh during processing: mark that entry as timed out on reload.

## 5. Design system

Calm and trustworthy: generous white space, one accent color, clear type hierarchy.

**Typography** (self-hosted)

| Role | Font | Size and weight |
| --- | --- | --- |
| Hero headline | Plus Jakarta Sans | 36px mobile, 56px desktop, 700 |
| Section heading | Plus Jakarta Sans | 24px, 600 |
| Body and inputs | Inter | 16px, 400 |
| Labels and help | Inter | 14px, 500 |
| Card number and IDs | JetBrains Mono | 14-22px, 500 |

**Color tokens**

| Token | Light | Dark |
| --- | --- | --- |
| Background | `#F7F8FC` | `#0B1020` |
| Surface | `#FFFFFF` | `#141A2E` |
| Text | `#111827` | `#E5E7EB` |
| Muted text | `#4B5563` | `#9CA3AF` |
| Accent | `#4F46E5` | `#818CF8` |
| Success | `#047857` | `#34D399` |
| Error | `#B91C1C` | `#F87171` |
| Warning | `#B45309` | `#FBBF24` |

Text on an accent-filled button must meet WCAG AA contrast in both themes.

**Spacing and shape**

- 4px scale: 8, 12, 16, 24, 32, 48, 64.
- Card radius 16px; input and button radius 10px.
- Inputs and buttons at least 44px tall.
- Content width up to 1120px; side padding 16px mobile, 32px desktop.

**Visual character**

- Original SVG and gradient background art with a "flow" wave theme.
- 150-300ms transitions, animated success check, card flip.
- Dark mode follows the system first, then remembers the user's choice.
- Status uses icon and text, not color alone.

## 6. Architecture

```text
src/
  components/
    layout/      Header.tsx, Hero.tsx, Footer.tsx, ThemeToggle.tsx
    payment/     PaymentForm.tsx, CardInput.tsx, ExpiryInput.tsx,
                 CvvInput.tsx, AmountInput.tsx, CardPreview.tsx, CardBadge.tsx
    status/      StatusScreen.tsx, ProcessingView.tsx, SuccessView.tsx,
                 FailedView.tsx, TimeoutView.tsx
    history/     TransactionHistory.tsx, TransactionItem.tsx, TransactionDetails.tsx
    ui/          Button.tsx, Field.tsx, Modal.tsx
  hooks/         usePaymentForm.ts, usePayment.ts, useTheme.ts
  services/      mockGateway.ts, paymentApi.ts
  store/         index.ts, paymentSlice.ts, historySlice.ts, uiSlice.ts, hooks.ts
  utils/         validation.ts, formatters.ts, cardType.ts, storage.ts, errors.ts
  types/         payment.ts
  App.tsx
  main.tsx
```

`paymentApi.ts` owns the 6-second `AbortController` and maps gateway and network results to typed outcomes.

```typescript
type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';
type Currency = 'INR' | 'USD';
type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';

interface PaymentPayload {
  transactionId: string;
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: number;
  currency: Currency;
  attempt: number;
}

interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: Exclude<PaymentStatus, 'idle'>;
  attempts: number;
  createdAt: string;
  updatedAt: string;
  cardType: CardType;
  last4: string;
  cardholderName: string;
  failureReason?: string;
}
```

**State ownership**

- **Redux store:** payment status, transaction ID, attempt count, result, history, shared UI state such as theme.
- **Local state:** form values and touched flags.
- **Memory only:** card payload needed for retry. Never written to `localStorage` or kept in persisted state.

## 7. Coding rules

**Code quality**

- Clean, modular, maintainable code with separation of concerns.
- One responsibility per component, each in its own file.
- No business logic inside JSX; validation, formatting and API calls live in `utils/`, `hooks/`, `services/`.
- TypeScript strict mode, no `any`, typed interfaces for all data.
- Lifecycle, history and shared UI state live in Redux Toolkit.
- Clear names, named constants instead of magic numbers, no unused code or stray `console.log`.

**Error handling**

- Network errors are handled separately from gateway failures.
- Raw error objects never reach the screen; messages are friendly and readable.
- Timeout is handled with an `AbortController` 6-second signal.
- Corrupt or unavailable `localStorage` must not crash the app.

**Responsiveness and accessibility**

- Works at 375px and 1280px with no horizontal scrolling.
- Every input has a visible label.
- Errors link to inputs with `aria-describedby`, plus `aria-invalid`.
- Focus moves to the result heading after each state change, and back to the form on "New payment".
- Processing and result messages use a live region.
- Fully keyboard usable, visible focus rings; the details dialog traps and restores focus.

**Payment UX**

- Prevent double submission everywhere, including Enter and Retry.
- Handle slow networks gracefully.
- Give clear feedback at every stage.

## 8. Build plan and commits

Repository: <https://github.com/YASH-AI6/Dscribe_ReactAssignment>, branch `main`.

After every section: run type check, tests and build; summarise the changes; propose the commit message; **commit and push only after approval**.

| Step | Section | Commit message |
| --- | --- | --- |
| 0 | README title | `first commit` |
| 1 | PRD, project setup, Tailwind, folders, types | `chore: set up React, TypeScript and project structure` |
| 2 | Validation, formatting, card detection, tests | `feat: add card validation and formatting utilities` |
| 3 | Payment form and card preview | `feat: build payment form with live card preview` |
| 4 | Mock gateway, timeout, Redux store | `feat: add mock gateway and payment state` |
| 5 | Status screens and retry | `feat: add payment status screens and retry flow` |
| 6 | Transaction history and details | `feat: add persistent transaction history` |
| 7 | Landing hero, dark mode, animations | `feat: add landing page, dark mode and motion` |
| 8 | Accessibility, responsive checks, tests | `test: cover payment flow and polish accessibility` |
| 9 | README and deployment | `docs: add README and deployment details` |

Required features (steps 1-6) come before visual extras.

## 9. Acceptance and submission

- [ ] Real-time validation; Pay disabled until valid
- [ ] Card formatting, badge, expiry and CVV rules; INR and USD
- [ ] Live card preview with CVV flip
- [ ] Success, Failed and Timeout screens; abort at 6 s
- [ ] Retry stops at 3 attempts; one history entry per transaction
- [ ] History survives refresh and opens details
- [ ] Keyboard, focus and `aria-describedby` verified
- [ ] 375px and 1280px verified in light and dark
- [ ] Unit tests for validation, gateway timing, abort, retry limit
- [ ] Type check, tests and production build pass

**Submission:** public GitHub repo with at least one meaningful commit per completed section; live deployment on Vercel (mandatory); README with setup steps, test cards, state library reasoning, assumptions and anything incomplete.

## 10. Assumptions

- Amex uses 15 digits in 4-6-5 grouping, although the assignment describes groups of 4.
- Only Visa, Mastercard and Amex are accepted; Visa is limited to 16 digits.
- The Luhn check is an addition beyond the assignment.
- "Maximum 3 attempts" includes the first attempt.
- The amount limit and name rules are our own choices.

**Test cards** (any future expiry): Visa `4242 4242 4242 4242`, Mastercard `5555 5555 5555 4444`, Amex `3782 822463 10005` (4-digit CVV).
