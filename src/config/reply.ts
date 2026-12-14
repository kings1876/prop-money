// Reply Portal configuration (WebForge Section P): the one place for brand, currency, channels and
// payment copy used by the admin dashboard, the customer payment pages and every outbound email.
// Bank details are pasted per order in the dashboard; the shop's crypto wallet addresses live here
// so the composer can pre-fill them.

export const SITE_NAME = 'Australia Prop Money';
export const SITE_DOMAIN = 'australianprops.com';

export const ORDER_PREFIX = 'APM';

export interface PaymentMethod {
  id: string;
  label: string;
  opening: string; // {amount} and {ref} are filled in
  closing: string;
  detail?: string; // fixed details pre-filled in the dashboard composer (crypto wallets)
}

/** Crypto options offered at checkout; ids match entries in REPLY.paymentMethods. */
export const CRYPTO_METHOD_IDS = ['btc', 'usdt-trc20', 'eth'];
export const DEFAULT_METHOD_ID = 'bank-transfer';
/** Bank options offered on the order form; details are emailed after the order is reviewed. */
export const BANK_METHOD_IDS = ['bank-transfer', 'payid', 'osko'];

export const REPLY = {
  brand: { primary: '#C87D55', headerDark: '#17191C' }, // accent (copper) and email header band
  currency: { code: 'AUD', symbol: '$', locale: 'en-AU' },
  channels: {
    email: 'orders@australianprops.com',
    whatsapp: '' as string // e.g. '+614xxxxxxxx'; empty keeps every WhatsApp feature switched off
  },
  headerTagline: 'Prop money for film, TV, theatre and training',
  dispatchLine: 'Your order is dispatched with tracking, free, as soon as payment clears.',
  complianceLine: 'Prop money is not legal tender and is supplied for film, TV, theatre, photography and training use only.',
  paymentMethods: <PaymentMethod[]>[
    // Crypto: the shop's own wallets (checksums verified). `detail` pre-fills the dashboard composer;
    // the admin adds the exact coin amount at today's rate before sending.
    {
      id: 'btc',
      label: 'Bitcoin (BTC)',
      opening: 'Please send {amount} worth of Bitcoin (BTC) to the wallet below.',
      closing: 'Send BTC on the Bitcoin network only. Include {ref} in your confirmation so we can match your payment.',
      detail: 'BTC address: bc1qzn330nvevy8l2phf2swc25znd8ct6ju9gdprl7\nNetwork: Bitcoin'
    },
    {
      id: 'usdt-trc20',
      label: 'USDT (TRC-20)',
      opening: 'Please send {amount} worth of USDT to the wallet below.',
      closing: 'Send USDT on the Tron (TRC-20) network only; USDT sent on any other network will be lost. Include {ref} in your confirmation.',
      detail: 'USDT address: TBnrAF6yjaYyUBXFGDzDUdkUG7EZr6qrFN\nNetwork: Tron (TRC-20)'
    },
    {
      id: 'eth',
      label: 'Ethereum (ETH)',
      opening: 'Please send {amount} worth of Ethereum (ETH) to the wallet below.',
      closing: 'Send ETH on the Ethereum mainnet only. Include {ref} in your confirmation so we can match your payment.',
      detail: 'ETH address: 0x71e590e953d8DBf7a2d8a4Fa58Ea55c3c57A6f8C\nNetwork: Ethereum (ERC-20)'
    },
    {
      id: 'bank-transfer',
      label: 'Bank Transfer (EFT)',
      opening: 'Please transfer {amount} using the details below.',
      closing: 'Use {ref} as the payment reference so we can match your payment.'
    },
    {
      id: 'payid',
      label: 'PayID',
      opening: 'Please pay {amount} by PayID using the details below.',
      closing: 'Use {ref} as the payment description.'
    },
    {
      id: 'osko',
      label: 'Osko (instant bank transfer)',
      opening: 'Please pay {amount} by Osko using the details below.',
      closing: 'Use {ref} as the payment description.'
    },
    {
      id: 'other',
      label: 'Other',
      opening: 'Please pay {amount} using the details below.',
      closing: 'Quote {ref} with your payment.'
    }
  ]
};

