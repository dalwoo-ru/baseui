// The Dungeons category of WoW Forever, from the factory: the catalog of the dungeons as cards with their level and their starting price, the journal of a dungeon in a dialog (a guide, its loot with
// the tooltips of the game, the ways to book it), and the form of a run request. The data is assets/dungeons (catalog.json and guide.json); the model is dungeons-core.js (tests/dungeons.test.mjs).
import { useState, useEffect, useMemo } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { ClickableCard, Card } from '../../../src/components/Card.jsx';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { Tabs } from '../../../src/components/Tabs.jsx';
import { Tooltip } from '../../../src/components/Tooltip.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { SearchInput } from '../../../src/components/SearchInput.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { SelectInput } from '../../../src/components/SelectInput.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { TextAreaInput } from '../../../src/components/TextAreaInput.jsx';
import { Form } from '../../../src/components/Form.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { ItemTooltip, QUALITY } from '../components/configurator.jsx';
import { Page } from './ui.jsx';
import { GAME_STAGES, filterDungeons, filterLoot, lootQueryFor, priceText, tierText, requestText } from './dungeons-core.js';

const ART = './assets/dungeons';
const art = (file) => `${ART}/${file}`;
const opts = (list, all) => [{ value: '', label: all }, ...list.map((v) => ({ value: v, label: v }))];

/** An item of the loot: its picture and name in the color of its quality; its tooltip shows the lines of the game. */
function LootItem({ item }) {
  const tip = (
    <ItemTooltip
      name={item.name} quality={item.quality}
      lines={[{ text: item.slot, right: item.type }, ...(item.level ? [{ text: `Requires level ${item.level}` }] : []), ...(item.stats ? [{ text: item.stats }] : []), { text: `Dropped by: ${item.from}` }, { text: 'Possible drop', tone: 'grey' }]}
    />
  );
  return (
    <Tooltip content={tip} placement="top">
      <div className="dun-item" tabIndex={0} data-item={item.id}>
        <img src={art(item.image)} alt="" width="44" height="44" loading="lazy" />
        <span><strong className={QUALITY[item.quality] || QUALITY[1]}>{item.name}</strong><small>{[item.slot, item.type].filter(Boolean).join(' / ')}</small><small>{item.from}</small></span>
      </div>
    </Tooltip>
  );
}

function Loot({ dungeon: d, initialQuery }) {
  const [query, setQuery] = useState(initialQuery);
  const [slot, setSlot] = useState('');
  const [type, setType] = useState('');
  const [source, setSource] = useState('');
  const [showAll, setShowAll] = useState(!!initialQuery);
  const filtered = filterLoot(d.items, query, slot, type);
  const sources = [...new Set(filtered.map((i) => i.from).filter(Boolean))].sort();
  const items = filterLoot(filtered, '', '', '', source);
  const options = (key) => [...new Set(d.items.map((i) => i[key]).filter(Boolean))].sort();
  return (
    <div className="dun-stack">
      <div><h3 className="dun-h3">{d.items.length ? 'What could drop for you' : `Explore ${d.name}`}</h3><p className="dun-text">{d.items.length ? 'Explore rare and epic gear and its loot sources' : 'Planning a particular drop? Ask which run or wing covers your item and confirm who receives eligible gear'}</p></div>
      {d.items.length > 0 && (
        <>
          {query && <p className="dun-text">Matching “{query}” <Button variant="ghost" size="sm" label="Show all loot" onClick={() => { setQuery(''); setSource(''); setShowAll(false); }} /></p>}
          <div className="dun-filters">
            <SelectInput label="Slot" size="sm" options={opts(options('slot'), 'All slots')} value={slot} onValueChange={(v) => { setSlot(v); setSource(''); setShowAll(false); }} />
            <SelectInput label="Type" size="sm" options={opts(options('type'), 'All item types')} value={type} onValueChange={(v) => { setType(v); setSource(''); setShowAll(false); }} />
            <SelectInput label="Loot source" size="sm" options={opts(sources, 'All loot sources')} value={source} onValueChange={(v) => { setSource(v); setShowAll(false); }} />
          </div>
          <p role="status" className="dun-small">{items.length} matching items</p>
          <div className="dun-loot">{(showAll ? items : items.slice(0, 8)).map((i) => <LootItem key={i.id} item={i} />)}{!items.length && <p className="dun-text">No recorded items match these filters</p>}</div>
          {items.length > 8 && <Button variant="secondary" size="sm" label={showAll ? 'Show fewer items' : `Show all ${items.length} items`} onClick={() => setShowAll(!showAll)} />}
        </>
      )}
      <div className="dun-note"><Icon name="ShieldTick" size={20} /><div><h4>Loot Priority changes who gets the drop.</h4><p className="dun-text">It does not make an item drop. Group Loot means rolling; with World Tour Loot Priority, gear drops for your spec go to you</p></div></div>
    </div>
  );
}

function Preparation({ dungeon, guide, onRequest }) {
  const checks = [
    ...(!guide ? [['Check your character and access', 'Confirm the level, faction and any key your chosen run requires']] : []),
    ['Separate dungeon quests from pre-quests', 'Ask which quests you must collect and which outside chains are covered'],
    ['Arrange the journey or a summon', 'Confirm the entrance plan with your group before the start'],
    ['Agree the team, method and start', 'Check who joins the group, who plays, and when the run starts'],
  ];
  return (
    <div className="dun-stack">
      <div><h3 className="dun-h3">{guide?.title ?? `Before you enter ${dungeon.name}`}</h3><p className="dun-text">{guide?.intro ?? 'Prepare your character, then agree what your run covers'}</p></div>
      {guide && (
        <>
          <div className="dun-access">{guide.access.map((a) => <div key={a.title}><h4>{a.title}</h4><p className="dun-text">{a.text}</p></div>)}</div>
          <section><h3 className="dun-h3">Bring the right quests</h3><dl className="dun-quests">{guide.quests.map((q) => <div key={q.title}><dt>{q.title}</dt><dd className="dun-text">{q.text}</dd></div>)}</dl><p className="dun-text">{guide.note}</p></section>
        </>
      )}
      <ol className="dun-checks">{checks.map(([title, text], i) => <li key={title}><span>{i + 1}</span><div><h4>{title}</h4><p className="dun-text">{text}</p></div></li>)}</ol>
      <div><Button variant="secondary" label="Prepare a run request" onClick={onRequest} /></div>
    </div>
  );
}

function Journal({ dungeon: d, data, query, onRequest }) {
  const itemQuery = lootQueryFor(d, query);
  const [tab, setTab] = useState(itemQuery ? 'loot' : 'prepare');
  const guide = data.guides[d.id];
  const services = (
    <div className="dun-stack">
      <div><h3 className="dun-h3">Choose how to book {d.name}</h3><p className="dun-text">One destination, or a set of runs for your level</p></div>
      <div className="dun-cards">
        <Card padding={6}><div className="dun-stack"><p className="dun-small">Single dungeon</p><h4 className="dun-h4">{d.name}</h4><p className="dun-text">Choose the run, method and loot options on the product</p><Button variant="primary" label="View run options" href={d.product} target="_blank" /></div></Card>
        {d.sets.length > 0 && <Card padding={6}><div className="dun-stack"><p className="dun-small">World Tour</p><h4 className="dun-h4">Several dungeons, one order</h4><p className="dun-text">{tierText(d)}. {data.setScope?.[d.id]} Check the complete set for your faction</p><Button variant="secondary" label="Explore the set" href="#/games/wow-forever" /></div></Card>}
      </div>
      <div className="dun-note"><Icon name="Clock" size={20} /><div><h4>Have a limited window to play?</h4><p className="dun-text">Request a start time before checkout. A completion estimate is not a confirmed start</p><Button variant="secondary" label="Prepare a start-time request" onClick={onRequest} /></div></div>
    </div>
  );
  return (
    <div data-journal={d.id}>
      <div className="dun-hero">
        {!d.iconCover && <img src={art(d.image)} alt="" style={d.imageZoom ? { transform: `scale(${d.imageZoom})` } : undefined} />}
        <p className="dun-overline">WoW Forever / Dungeon journal</p>
        <h2 className="dun-title">{d.name}</h2>
        <p className="dun-meta"><span>Lv. {d.levelRange}</span><span>from <strong>{priceText(d)}</strong></span><span className="dun-muted">{tierText(d)}</span></p>
      </div>
      <Tabs
        value={tab} onValueChange={setTab} label="Dungeon information"
        items={[
          { value: 'prepare', label: guide ? 'Dungeon guide' : 'Before your run', content: <div className="dun-pad"><Preparation dungeon={d} guide={guide} onRequest={onRequest} /></div> },
          { value: 'loot', label: 'Loot', content: <div className="dun-pad"><Loot dungeon={d} initialQuery={itemQuery} /></div> },
          { value: 'services', label: 'Run options', content: <div className="dun-pad">{services}</div> },
        ]}
      />
      <div className="dun-foot"><div><p><strong>Ready to run {d.name}?</strong></p><p className="dun-small">Choose your options and see the current price</p></div><Button variant="primary" label="View run options" href={d.product} target="_blank" /></div>
    </div>
  );
}

/** The request of a run to discuss with support: a form, then the words to copy. It does not reserve a start time. */
function RunRequest({ dungeonId, dungeons, onClose }) {
  const { toast } = useToast();
  const [f, setF] = useState({ dungeon: dungeonId ?? 'world-tour', region: 'EU', faction: '', level: '', realm: '', method: 'Self-play — I play', time: '', notes: '' });
  const [preview, setPreview] = useState('');
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const text = (k) => (e) => set(k)(e.target.value);
  const need = (v) => (String(v).trim() ? null : 'Fill in this field');
  const copy = async () => {
    try { await navigator.clipboard.writeText(preview); toast({ message: 'Run request copied', status: 'success' }); } catch { toast({ message: 'Select and copy the request text above', status: 'warning' }); }
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Start with your schedule" subtitle="Prepare the details to discuss with support. This does not reserve a start time" primaryAction={preview ? <Button variant="primary" label="Copy request" onClick={copy} data-test-id="run-copy" /> : <Button variant="primary" type="submit" form="dun-request" label="Review my request" data-test-id="run-review" />} secondaryAction={preview ? <Button variant="secondary" label="Edit details" onClick={() => setPreview('')} /> : undefined}>
      {preview ? (
        <div className="dun-stack"><h3 className="dun-h3">Your run request</h3><p data-request-preview className="dun-preview">{preview}</p><p className="dun-small">Share these details with support and confirm the terms before checkout</p></div>
      ) : (
        <Form id="dun-request" onSubmit={() => setPreview(requestText(f, dungeons))}>
          <div className="dun-stack">
            <SelectInput label="Dungeon or dungeon set" options={[{ value: 'world-tour', label: 'World Tour — dungeon set' }, ...dungeons.map((d) => ({ value: d.id, label: d.name }))]} value={f.dungeon} onValueChange={set('dungeon')} />
            <div className="dun-filters dun-filters--two">
              <SelectInput label="Region" options={opts(['EU', 'US'], 'Region').slice(1)} value={f.region} onValueChange={set('region')} />
              <SelectInput label="Faction" options={opts(['Alliance', 'Horde'], 'Choose faction')} value={f.faction} onValueChange={set('faction')} validate={need} />
              <TextInput label="Character level" type="number" value={f.level} onChange={text('level')} validate={(v) => (v >= 1 && v <= 60 ? null : 'A level from 1 to 60')} />
              <SelectInput label="Realm type" options={opts(['PvE', 'PvP', 'RP', 'RP-PvP'], 'Choose realm')} value={f.realm} onValueChange={set('realm')} validate={need} />
            </div>
            <SelectInput label="How do you want to play?" options={[{ value: 'Self-play — I play', label: 'Self-play — I play' }, { value: 'Piloted — a PRO plays', label: 'Piloted — a PRO plays' }]} value={f.method} onValueChange={set('method')} caption="This is your preference. Confirm availability and check the method on the product before checkout" />
            <TextInput label="Preferred date, time and time zone" value={f.time} onChange={text('time')} validate={need} />
            <TextAreaInput label="Anything to arrange?" minRows={3} maxRows={6} value={f.notes} onChange={text('notes')} />
          </div>
        </Form>
      )}
    </Dialog>
  );
}

export function Dungeons() {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState('all');
  const [tier, setTier] = useState('');
  const [faction, setFaction] = useState('');
  const [layout, setLayout] = useState('catalog');
  const [selected, setSelected] = useState(null);
  const [journalOpen, setJournalOpen] = useState(false);
  const [request, setRequest] = useState(null);
  useEffect(() => {
    let live = true;
    Promise.all([fetch(art('catalog.json')).then((r) => r.json()), fetch(art('guide.json')).then((r) => r.json())]).then(([catalog, guide]) => { if (live) setData({ ...catalog, ...guide }); });
    return () => { live = false; };
  }, []);
  const visible = useMemo(() => (data ? filterDungeons(data.dungeons, query, tier, faction, stage) : []), [data, query, tier, faction, stage]);
  if (!data) return <Page><Status status="neutral" title="Loading the dungeons" /></Page>;
  const dungeon = data.dungeons.find((d) => d.id === (selected ?? visible[0]?.id));
  const reset = () => { setQuery(''); setTier(''); setFaction(''); setStage('all'); };
  const open = (id) => { setSelected(id); setJournalOpen(true); };
  return (
    <div className="dun">
      <section id="dungeon-catalog" aria-labelledby="dungeons-heading">
        <div className="dun-head">
          <div><a href="#/games/wow-forever" className="dun-crumb">World of Warcraft: Forever</a><h1 id="dungeons-heading" className="dun-h1">Dungeons</h1></div>
          <Button variant="ghost" label="World Tour sets" href="#/games/wow-forever" />
        </div>
        <div className="dun-bar">
          <SegmentedControl label="Filter dungeons by level range" showLabel={false} size="md" value={stage} onValueChange={setStage} options={GAME_STAGES.map((s) => ({ value: s.value, label: s.label }))} />
          <SearchInput label="Search dungeons, loot and loot sources" placeholder="Search dungeons or items" labelPlacement="none" size="sm" value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')} data-test-id="dun-search" />
          <SelectInput label="World Tour set" size="sm" options={[{ value: '', label: 'All dungeons' }, ...data.tiers.map((t) => ({ value: t, label: `Levels ${t.replace('-', '–')}` }))]} value={tier} onValueChange={(v) => { setTier(v); setFaction(''); }} />
          {tier && <SelectInput label="Faction" size="sm" options={[{ value: '', label: 'Both factions' }, { value: 'alliance', label: 'Alliance' }, { value: 'horde', label: 'Horde' }]} value={faction} onValueChange={setFaction} />}
          {(query || tier || stage !== 'all') && <Button variant="ghost" label="Clear filters" onClick={reset} />}
          <span role="status" className="dun-count">{visible.length === data.dungeons.length ? visible.length : `${visible.length} of ${data.dungeons.length}`} dungeons</span>
          <SegmentedControl label="Catalog layout" showLabel={false} size="md" value={layout} onValueChange={setLayout} options={[{ value: 'catalog', label: 'Catalog' }, { value: 'journal', label: 'Journal' }]} />
        </div>
        {!visible.length ? (
          <Status status="neutral" icon={<Icon name="SearchSm" size={28} />} title="No dungeons match that search" description="Try another level range, dungeon, item or World Tour set" actionLabel="Show all dungeons" onAction={reset} />
        ) : layout === 'catalog' ? (
          <div className="dun-grid" data-catalog-grid>
            {visible.map((d) => (
              <ClickableCard key={d.id} label={`Open ${d.name} journal, levels ${d.levelRange}, from ${priceText(d)}`} onClick={() => open(d.id)} padding={0} className="dun-card" data-dungeon={d.id}>
                <span className="dun-card__art"><img src={art(d.image)} alt="" loading="lazy" style={d.imageZoom ? { transform: `scale(${d.imageZoom})` } : undefined} className={d.iconCover ? 'dun-card__icon' : undefined} /></span>
                <span className="dun-card__copy">
                  <span className="dun-card__level">Level {d.levelRange}</span>
                  <span className="dun-card__name">{d.name}</span>
                  <span className="dun-card__price"><span>From</span><strong>{priceText(d)}</strong></span>
                </span>
              </ClickableCard>
            ))}
          </div>
        ) : dungeon && (
          <div className="dun-split">
            <nav aria-label="Choose a dungeon" className="dun-index">
              {visible.map((d) => (
                <a key={d.id} href="#/dungeons" data-index-dungeon={d.id} aria-current={d.id === dungeon.id ? 'true' : undefined} onClick={(e) => { e.preventDefault(); setSelected(d.id); }}>
                  <img src={art(d.image)} alt="" width="64" height="48" /><span><strong>{d.name}</strong><small>Lv. {d.levelRange} / from {priceText(d)}</small></span>
                </a>
              ))}
            </nav>
            <div className="dun-inline"><Journal key={`${dungeon.id}:${query}`} dungeon={dungeon} data={data} query={query} onRequest={() => setRequest(dungeon.id)} /></div>
          </div>
        )}
      </section>
      <section aria-label="Plan before you book" className="dun-plan">
        {[['Clock', 'Start time, before checkout', 'Tell us when you can play. Ask for a confirmed start'], ['Zap', 'Know your quest plan', 'Check quest pickup, pre-quests and outside chains before your run'], ['ShieldTick', 'Plan the way in', 'Confirm a summon or arrange your route to the entrance']].map(([icon, title, text]) => (
          <article key={title}><Icon name={icon} size={20} /><div><h2>{title}</h2><p className="dun-text">{text}</p></div></article>
        ))}
      </section>
      <section aria-label="Other dungeon services" className="dun-cards">
        <Card padding={6}><div className="dun-stack"><h2 className="dun-h3">Have a particular run in mind?</h2><p className="dun-text">Choose your dungeon, play method and preferred time. Keep the details together</p><div><Button variant="secondary" label="Prepare my run request" onClick={() => setRequest('world-tour')} /></div></div></Card>
        <Card padding={6}><div className="dun-stack"><div className="dun-coin"><img src={art('coin.jpg')} alt="" width="48" height="48" loading="lazy" /><h2 className="dun-h3">Tarnished Undermine Real</h2></div><p className="dun-text">Looking for the currency service? Choose your amount on the product page</p><div><Button variant="secondary" label="View farming options" href={data.currency} target="_blank" /></div></div></Card>
      </section>
      {journalOpen && dungeon && (
        <Dialog open onOpenChange={setJournalOpen} aria-label="Dungeon journal" title={dungeon.name} className="dun-dialog">
          <Journal key={`${dungeon.id}:${query}`} dungeon={dungeon} data={data} query={query} onRequest={() => { setJournalOpen(false); setRequest(dungeon.id); }} />
        </Dialog>
      )}
      {request && <RunRequest key={request} dungeonId={request} dungeons={data.dungeons} onClose={() => setRequest(null)} />}
    </div>
  );
}
