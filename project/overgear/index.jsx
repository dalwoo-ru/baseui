// Optional product entry. The baseui entry point never imports Overgear.
export { ConstitutionBanner } from './ConstitutionBanner.jsx';
export { RULES, APPLICABLE_RULES, RULES_BY_ID, CONSTITUTION_VERSION, rule } from './constitution/rules.js';

// The components of the sublibrary, on top of baseui: what every product of Overgear draws the same way
export { CashbackMark, CashbackTag, CASHBACK, CASHBACK_HINT, cashbackOf } from './components/cashback.jsx';
export { PayBar, PayBarContent } from './components/paybar.jsx';
export { CategoryBar } from './components/categorybar.jsx';
export { money } from './components/money.js';
export { CountSwitch, RegionSelect, AddonTile, HowItWorks, ItemTooltip, QUALITY } from './components/configurator.jsx';
export { Callout, Mark, Quantity, RangeField, SellerBlock, OfferCard, CountdownTimer, PromoBanner, TrustFactorBlock, CALLOUT_TONES, MARK_TONES } from './components/kit.jsx';
export { discountFor, nextTier, priceOf, clampQuantity, countdown, countdownText, normalizeRange } from './components/kit-core.js';
