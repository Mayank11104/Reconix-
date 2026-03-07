export type RazorpayStatus =
  | 'created'
  | 'authorized'
  | 'captured'
  | 'settled'
  | 'failed'
  | 'cancelled'
  | 'pending'
  | 'refunded';

export type MatchStatus =
  | 'matched'
  | 'partial'
  | 'mismatch'
  | 'unmatched'
  | 'manually_matched';

export type PaymentMethod = 'card' | 'upi' | 'netbanking' | 'wallet';
