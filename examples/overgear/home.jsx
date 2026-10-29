import { useState } from '../../src/react.js';
import { Button } from '../../src/components/Button.jsx';
import { Card } from '../../src/components/Card.jsx';
import { Avatar } from '../../src/components/Avatar.jsx';
import { Icon } from '../../src/components/Icon.jsx';
import { Banner } from '../../src/components/Banner.jsx';
import { go } from './util.js';
import { GAMES, OFFERS, REVIEWS } from './data.js';
import { Page, Section, GameTile, OfferCard, Stars } from './ui.jsx';

const BENEFITS = [
  ['Coins01', 'Best value for your money', 'Fixed prices with no hidden fees. What you see on the offer is what you pay'],
  ['ShieldTick', '100% moneyback guarantee', 'If an order is not done as described, the money goes back to where it came from'],
  ['Package', 'One-stop shop', 'Gold, boosts, leveling and coaching for more than sixty games in one cart'],
];
const STEPS = [
  ['Browse the catalog', 'Pick a game and a service, then choose the options you need'],
  ['Book a slot and pay', 'Pay by card or a wallet. The money is held until the work is done'],
  ['The booster starts', 'A verified pro plays or helps you play, and you can follow it in the chat'],
  ['Confirm completion', 'Check the result, confirm, and leave a review'],
];

export function Home() {
  const [all, setAll] = useState(false);
  const games = all ? GAMES : GAMES.slice(0, 12);
  return (
    <Page>
      <div className="og-hero">
        <h1>Save your time getting items, currency and skills</h1>
        <p className="og-text">2,318,976 orders completed, rated 4.9 out of 5 by our clients</p>
        <div className="og-row">
          <Button variant="primary" size="lg" label="Start your journey" onClick={() => go('/games')} />
          <Button variant="ghost" size="lg" label="See best deals" onClick={() => go('/games/wow?s=hot')} />
        </div>
      </div>
      <Section title="Choose a game" action={<Button variant="ghost" label={all ? 'Show less' : `Show all ${GAMES.length}`} onClick={() => setAll(!all)} />}>
        <div className="og-grid og-grid--games">{games.map((g) => <GameTile key={g.slug} game={g} />)}</div>
      </Section>
      <Section title="Best deals" action={<Button variant="ghost" label="Explore all deals" onClick={() => go('/games/wow?s=hot')} />}>
        <div className="og-scroller">{OFFERS.filter((o) => o.badge).slice(0, 8).map((o) => <OfferCard key={o.id} offer={o} />)}</div>
      </Section>
      <Section title="How it works">
        <ol className="og-steps">
          {STEPS.map(([t, d], i) => (
            <li key={t}><span className="og-step-n" aria-hidden="true">{i + 1}</span><div className="og-stack og-stack--tight"><h3 className="og-h3">{t}</h3><p className="og-text">{d}</p></div></li>
          ))}
        </ol>
      </Section>
      <Section title="Gamers trust Overgear">
        <div className="og-grid og-grid--three">
          {BENEFITS.map(([icon, t, d]) => (
            <Card key={t} variant="surface" padding={5}>
              <div className="og-stack"><Icon name={icon} size={32} /><h3 className="og-h3">{t}</h3><p className="og-text">{d}</p></div>
            </Card>
          ))}
        </div>
      </Section>
      <Section title="What our clients say">
        <div className="og-scroller">
          {REVIEWS.map(([name, text]) => (
            <Card key={name} variant="surface" padding={5}>
              <div className="og-stack">
                <div className="og-row"><Avatar alt={name} size="sm" /><span className="og-text">{name}</span></div>
                <Stars value={5} />
                <p className="og-text">{text}</p>
              </div>
            </Card>
          ))}
        </div>
      </Section>
      <Banner status="info" title="We are hiring pro players">
        More than 5,000 pros already earn with us. Join them and play for clients on your own schedule
      </Banner>
    </Page>
  );
}
