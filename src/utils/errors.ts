// Every message a user can see about a problem lives here. Raw errors never reach the screen.

export const MESSAGES = {
  offline: 'You seem to be offline. Check your connection and try again — no attempt was used.',
  networkDuringRequest:
    'We lost the connection while talking to the bank. Your card was not charged; you can retry.',
  timeout: 'The bank took too long to respond, so we stopped waiting. You can safely retry.',
  unexpected: 'Something went wrong on our side. Please try again.',
  interrupted: 'The page was closed or refreshed before the bank replied.',
  finalFailure: 'This payment could not be completed after 3 attempts. Start a new payment to try again.',
} as const;
