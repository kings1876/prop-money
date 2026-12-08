// WebMCP: lets in-browser AI agents discover what they can do here. Navigation only: agents can
// browse and open the quote form, but a person always completes checkout and payment.
(function () {
  if (typeof navigator === 'undefined' || !navigator.modelContext) return;
  var go = function (path) {
    window.location.href = path;
    return { url: window.location.origin + path };
  };
  var slugs = { AUD: 'australian-dollars', USD: 'us-dollars', EUR: 'euro', GBP: 'british-pounds', CAD: 'canadian-dollars' };
  navigator.modelContext.provideContext({
    tools: [
      {
        name: 'browse_products',
        description: 'Browse prop money (one-sided, 75% scale, marked PROP COPY) by currency: AUD, USD, EUR, GBP or CAD.',
        inputSchema: { type: 'object', properties: { currency: { type: 'string', enum: ['AUD', 'USD', 'EUR', 'GBP', 'CAD'] } } },
        execute: async function (args) {
          var slug = args && args.currency && slugs[args.currency];
          return go(slug ? '/shop/' + slug : '/shop');
        }
      },
      {
        name: 'search_products',
        description: 'Search the prop money catalogue by text, e.g. "$100 AUD" or "euro".',
        inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
        execute: async function (args) {
          return go('/shop?q=' + encodeURIComponent(args.query || ''));
        }
      },
      {
        name: 'request_quote',
        description: 'Open the free quote form for bulk, custom or production orders.',
        inputSchema: { type: 'object', properties: {} },
        execute: async function () {
          return go('/contact');
        }
      },
      {
        name: 'read_guides',
        description: 'Open the guides: prop money law in Australia, staging cash on camera, budgeting, training.',
        inputSchema: { type: 'object', properties: {} },
        execute: async function () {
          return go('/blog');
        }
      }
    ]
  });
})();
