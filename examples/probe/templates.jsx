import { h, useState, useMemo } from '../../src/react.js';
import { Button } from '../../src/components/Button.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { ClickableCard } from '../../src/components/Card.jsx';
import { SegmentedControl } from '../../src/components/SegmentedControl.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Modal, TextField } from '../../src/base.jsx';
import { useToast } from '../../src/components/Toast.jsx';
import { I } from './icons.js';
import { TEMPLATES, CATEGORIES, BLOCK_TYPES } from './data.jsx';
import { go, plural } from './util.js';
import { useStore } from './store.jsx';

export function Templates() {
  const store = useStore();
  const { toast } = useToast();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState(null);
  const [name, setName] = useState('');
  const shown = useMemo(
    () => TEMPLATES.filter((t) => (category === 'all' || t.category === category) && `${t.name} ${t.desc}`.toLowerCase().includes(query.trim().toLowerCase())),
    [category, query],
  );
  const choose = (t) => {
    setPicked(t);
    setName(t.name);
  };
  const create = () => {
    const s = store.createFromTemplate(picked.id, name.trim() || picked.name);
    setPicked(null);
    toast({ message: `Draft “${s.name}” created`, status: 'success', duration: 3000 });
    go(`/study/${s.id}/build`);
  };
  return (
    <div className="pb-stack pb-stack--lg">
      <div className="pb-stack pb-stack--tight">
        <h1 className="pb-h1">Templates</h1>
        <span className="pb-muted">Start from a proven set of blocks and change anything.</span>
      </div>
      <div className="pb-toolbar">
        <SegmentedControl
          label="Category"
          size="md"
          value={category}
          onValueChange={setCategory}
          showIcon={false}
          items={[{ value: 'all', label: 'All' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
        />
        <div className="pb-search">
          <TextField
            size="sm"
            label="Search templates"
            startIcon={<I.SearchLg />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            clearable
            actionLabel="Clear search"
          />
        </div>
      </div>
      {shown.length ? (
        <div className="pb-cards pb-cards--wide">
          {shown.map((t) => (
            <ClickableCard key={t.id} label={`Use ${t.name}`} onClick={() => choose(t)} padding={20}>
              <div className="pb-stack">
                <div className="pb-row">
                  <span className="pb-tile">
                    <t.icon size={20} />
                  </span>
                  <span className="pb-grow" />
                  <Badge variant="secondary" size="md" label={t.category} />
                </div>
                <div className="pb-stack pb-stack--tight">
                  <b className="pb-h3">{t.name}</b>
                  <span className="pb-muted">{t.desc}</span>
                </div>
                <div className="pb-row pb-muted">
                  <I.Clock size={16} />
                  <span>{`${t.minutes} min · ${plural(t.blocks.length, 'block')}`}</span>
                </div>
              </div>
            </ClickableCard>
          ))}
        </div>
      ) : (
        <Status
          status="neutral"
          title="No templates found"
          description="Try another category or a different word."
          actionLabel="Show all"
          actionVariant="secondary"
          onAction={() => {
            setCategory('all');
            setQuery('');
          }}
        />
      )}
      <div className="pb-row pb-row--center">
        <Button
          variant="secondary"
          icon={<I.Plus />}
          onClick={() => {
            const s = store.createBlank();
            go(`/study/${s.id}/build`);
          }}
        >
          Start from scratch
        </Button>
      </div>
      <Modal
        open={!!picked}
        onOpenChange={(o) => !o && setPicked(null)}
        title={picked ? picked.name : ''}
        subtitle={picked ? `${picked.minutes} min · ${plural(picked.blocks.length, 'block')}` : undefined}
        primaryAction={
          <Button variant="primary" disabled={!name.trim()} onClick={create}>
            Create the study
          </Button>
        }
        secondaryAction={
          <Button variant="secondary" onClick={() => setPicked(null)}>
            Cancel
          </Button>
        }
      >
        {picked && (
          <div className="pb-stack">
            <p className="pb-muted pb-flush">{picked.desc}</p>
            <TextField size="sm" label="Study name" value={name} onChange={(e) => setName(e.target.value)} />
            <List size="sm" title="What is inside" aria-label="Blocks of the template">
              {picked.blocks.map((type, i) => (
                <ListItem key={i} icon={h(BLOCK_TYPES[type].icon)} subtitle={BLOCK_TYPES[type].hint}>
                  {BLOCK_TYPES[type].label}
                </ListItem>
              ))}
            </List>
          </div>
        )}
      </Modal>
    </div>
  );
}
