process.env.NODE_ENV = 'test';

const { parseCatalogQuery } = require('../../src/modules/products/products.validator');
const { validateStripeCheckoutUrl } = require('../../src/integrations/stripe/stripe.client');
const { parseQueryInt } = require('../../src/middleware/validate');

describe('Core scope: exactly 20 unit functions', () => {
  it('uses catalog defaults', () => expect(parseCatalogQuery({})).toMatchObject({ sort: 'newest', page: 1, pageSize: 20 }));
  it('normalizes catalog search text', () => expect(parseCatalogQuery({ q: '  Desk  ' }).q).toBe('Desk'));
  it('accepts a valid category UUID', () => expect(parseCatalogQuery({ categoryId: '11111111-1111-4111-8111-111111111111' }).categoryId).toBeTruthy());
  it('rejects an invalid category UUID', () => expect(() => parseCatalogQuery({ categoryId: 'bad' })).toThrow());
  it('accepts integer price bounds', () => expect(parseCatalogQuery({ minPrice: '100', maxPrice: '500' })).toMatchObject({ minPrice: 100, maxPrice: 500 }));
  it('rejects reversed price bounds', () => expect(() => parseCatalogQuery({ minPrice: '500', maxPrice: '100' })).toThrow());
  it('accepts true stock filtering', () => expect(parseCatalogQuery({ inStock: 'true' }).inStock).toBe(true));
  it('accepts false stock filtering', () => expect(parseCatalogQuery({ inStock: 'false' }).inStock).toBe(false));
  it('rejects malformed stock filtering', () => expect(() => parseCatalogQuery({ inStock: 'yes' })).toThrow());
  it('accepts supported catalog sorting', () => expect(parseCatalogQuery({ sort: 'price_asc' }).sort).toBe('price_asc'));
  it('rejects unsupported catalog sorting', () => expect(() => parseCatalogQuery({ sort: 'random' })).toThrow());
  it('accepts bounded pagination', () => expect(parseCatalogQuery({ page: '2', pageSize: '50' })).toMatchObject({ page: 2, pageSize: 50 }));
  it('rejects unknown catalog query fields', () => expect(() => parseCatalogQuery({ hidden: 'x' })).toThrow());
  it('accepts a Stripe HTTPS checkout URL', () => expect(validateStripeCheckoutUrl('https://checkout.stripe.com/c/pay/test')).toContain('checkout.stripe.com'));
  it('rejects a non-HTTPS checkout URL', () => expect(() => validateStripeCheckoutUrl('http://checkout.stripe.com/pay')).toThrow());
  it('rejects a non-Stripe checkout host', () => expect(() => validateStripeCheckoutUrl('https://example.com/pay')).toThrow());
  it('rejects checkout URL credentials', () => expect(() => validateStripeCheckoutUrl('https://u:p@checkout.stripe.com/pay')).toThrow());
  it('accepts a valid base-ten integer', () => expect(parseQueryInt('20', 'page', 1, 100)).toEqual({ value: 20 }));
  it('rejects a non-numeric query integer', () => expect(parseQueryInt('2x', 'page', 1, 100).error.code).toBe('FORMAT'));
  it('rejects an out-of-range query integer', () => expect(parseQueryInt('101', 'page', 1, 100).error.code).toBe('RANGE'));
});
