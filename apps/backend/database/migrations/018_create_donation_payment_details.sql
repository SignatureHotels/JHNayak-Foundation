-- Editable bank transfer and QR-code payment instructions for the donation page.
CREATE TABLE IF NOT EXISTS public.donation_payment_details (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  account_holder_name TEXT NOT NULL,
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  account_type TEXT NOT NULL,
  ifsc_code TEXT NOT NULL,
  branch_name TEXT NOT NULL,
  upi_id TEXT NOT NULL DEFAULT '',
  qr_image_url TEXT NOT NULL DEFAULT '',
  payment_note TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.donation_payment_details (
  id, account_holder_name, bank_name, account_number, account_type,
  ifsc_code, branch_name, upi_id, qr_image_url, payment_note
)
VALUES (
  1, 'JH Nayak Foundation', 'Your Bank Name', 'Enter account number',
  'Current Account', 'Enter IFSC code', 'Enter branch name', '', '',
  'After making your donation, please retain your payment confirmation for our records.'
)
ON CONFLICT (id) DO NOTHING;
