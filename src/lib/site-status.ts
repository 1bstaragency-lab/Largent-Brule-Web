// Master open/closed switch for the storefront.
//
// true  → the site is closed: the homepage shows the VIP gate with SMS +
//         email capture (whether or not the countdown has run out),
//         /collections shows "Coming Soon" with the same capture form,
//         product pages show the "Notify Me" view (no Add to Cart) and
//         checkout is disabled.
// false → the site opens normally (homepage unlocks once LAUNCH_DATE
//         passes, product pages sell when the product is ACTIVE in Shopify).
//
// The hidden 5-tap-logo password on the homepage still lets the team in
// while the site is closed.
export const SITE_CLOSED = true;
