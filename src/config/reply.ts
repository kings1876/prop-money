// Reply Portal configuration (WebForge Section P): the one place for brand, currency, channels and
// payment copy used by the admin dashboard, the customer payment pages and every outbound email.
// Real payment details (account numbers etc.) are never stored here: the admin pastes them per order.

export const SITE_NAME = 'Australia Prop Money';
export const SITE_DOMAIN = 'australianprops.com';

export const ORDER_PREFIX = 'APM';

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
  paymentMethods: [
    {
      id: 'bank-transfer',
      label: 'Bank transfer (EFT)',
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
      id: 'other',
      label: 'Other',
      opening: 'Please pay {amount} using the details below.',
      closing: 'Quote {ref} with your payment.'
    }
  ]
};

export type PaymentMethod = (typeof REPLY.paymentMethods)[number];
