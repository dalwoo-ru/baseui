import { h, useState, useEffect } from '../../src/react.js';
import { Button, IconButton } from '../../src/components/Button.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { Card } from '../../src/components/Card.jsx';
import { Dropdown } from '../../src/components/Dropdown.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { SegmentedControl } from '../../src/components/SegmentedControl.jsx';
import { Status } from '../../src/components/Status.jsx';
import { NumberInput } from '../../src/components/NumberInput.jsx';
import { AlertDialog } from '../../src/components/AlertDialog.jsx';
import { Avatar } from '../../src/components/Avatar.jsx';
import { Breadcrumbs } from '../../src/components/Breadcrumbs.jsx';
import { Tooltip } from '../../src/components/Tooltip.jsx';
import { Modal, TextField, Switch, Select } from '../../src/base.jsx';
import { useToast } from '../../src/components/Toast.jsx';
import { BlockView } from './blocks.jsx';
import { Screen, SCREENS } from './screens.jsx';
import { I } from './icons.js';
import { BLOCK_TYPES, STATUS, newBlock, uid, memberOf } from './data.jsx';
import { go, ago, plural, useMedia } from './util.js';
import { useStore } from './store.jsx';

/** The title of a study page: breadcrumbs, name, status and the actions that fit the status. */
export function StudyHeader({ study, tab, onShare, children }) {
  const store = useStore();
  const { toast } = useToast();
  const [confirm, setConfirm] = useState(null);
  const [label, tone] = STATUS[study.status];
  const owner = memberOf(study.owner);
  const set = (status, message) => {
    store.update(study.id, { status });
    toast({ message, status: 'success', duration: 3000 });
  };
  const primary =
    study.status === 'draft' ? (
      <Button variant="primary" icon={<I.Rocket01 />} onClick={() => setConfirm('publish')}>
        Publish
      </Button>
    ) : study.status === 'live' ? (
      <Button variant="secondary" icon={<I.PauseCircle />} onClick={() => set('paused', 'Study paused: no new responses')}>
        Pause
      </Button>
    ) : study.status === 'paused' ? (
      <Button variant="primary" icon={<I.Play />} onClick={() => set('live', 'Study resumed')}>
        Resume
      </Button>
    ) : (
      <Button
        variant="secondary"
        icon={<I.Copy01 />}
        onClick={() => {
          const c = store.duplicate(study.id);
          toast({ message: 'Duplicated as a draft', status: 'success', action: { label: 'Open', onClick: () => go(`/study/${c.id}/build`) } });
        }}
      >
        Duplicate
      </Button>
    );
  return (
    <div className="pb-stack">
      <div className="pb-crumbs">
        <Breadcrumbs items={[{ label: 'Studies', onClick: () => go('/') }, { label: study.name }]} />
      </div>
      <div className="pb-titlebar">
        <div className="pb-grow">
          <div className="pb-row pb-row--wrap">
            <h1 className="pb-h1">{study.name}</h1>
            <Badge variant={tone} size="md" label={label} />
          </div>
          <div className="pb-row pb-muted">
            <Avatar name={owner.name} size="xsm" tooltip={false} />
            <span>{`${owner.name} · created ${ago(study.created)} · ${plural(store.countOf(study), 'response')}`}</span>
          </div>
        </div>
        <div className="pb-actions">
          <Button variant="secondary" icon={<I.Eye />} onClick={() => go(`/run/${study.id}?preview=1`)}>
            Preview
          </Button>
          <Button variant="secondary" icon={<I.Share07 />} onClick={onShare}>
            Share
          </Button>
          {primary}
        </div>
      </div>
      <SegmentedControl
        label="Study sections"
        size="md"
        value={tab}
        onValueChange={(v) => go(`/study/${study.id}/${v}`)}
        items={[
          { value: 'build', label: 'Build', icon: <I.Edit05 /> },
          { value: 'results', label: 'Results', icon: <I.BarChart01 />, counter: store.countOf(study) || undefined },
        ]}
      />
      {children}
      <AlertDialog
        open={confirm === 'publish'}
        onOpenChange={(o) => !o && setConfirm(null)}
        title="Publish this study?"
        description="People with the link can start taking it right away. You can pause it at any time."
        confirmLabel="Publish"
        onConfirm={() => {
          setConfirm(null);
          set('live', 'Study is live');
          onShare && onShare();
        }}
      />
    </div>
  );
}

/** The link, the panel and the embed: how a study reaches people. */
export function ShareModal({ study, open, onClose }) {
  const { toast } = useToast();
  const [anyone, setAnyone] = useState(true);
  const link = `${location.origin}${location.pathname.replace(/examples\/probe\/.*$/, '')}examples/probe/#/run/${study.id}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      /* clipboard unavailable */
    }
    toast({ message: 'Link copied', status: 'success', duration: 2200 });
  };
  return (
    <Modal
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="Share the study"
      subtitle={study.status === 'draft' ? 'The link works once the study is published' : 'Anyone with the link can respond'}
      primaryAction={
        <Button variant="primary" onClick={onClose}>
          Done
        </Button>
      }
      secondaryAction={
        <Button
          variant="secondary"
          icon={<I.Users01 />}
          onClick={() => {
            onClose();
            go(`/people?recruit=${study.id}`);
          }}
        >
          Recruit from the panel
        </Button>
      }
    >
      <div className="pb-stack">
        <TextField
          label="Study link"
          value={link}
          readOnly
          size="sm"
          action={<IconButton variant="ghost" size="sm" label="Copy the link" icon={<I.Copy01 />} onClick={copy} />}
        />
        <Switch size="md" label="Anyone with the link can respond" checked={anyone} onCheckedChange={setAnyone} />
        <Button
          variant="secondary"
          icon={<I.PlayCircle />}
          onClick={() => {
            onClose();
            go(`/run/${study.id}`);
          }}
        >
          Take it yourself
        </Button>
        <span className="pb-muted">Taking it yourself adds a real response to the results.</span>
      </div>
    </Modal>
  );
}

const move = (list, i, d) => {
  const next = [...list];
  const j = i + d;
  if (j < 0 || j >= next.length) return list;
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

function Editor({ block, patch }) {
  const t = block.type;
  const screens = Object.entries(SCREENS).map(([value, s]) => ({ value, label: s.label }));
  const targets = block.screen ? Object.entries(SCREENS[block.screen].targets).map(([value, label]) => ({ value, label })) : [];
  return (
    <div className="pb-stack">
      <div className="pb-row">
        <span className="pb-tile">{h(BLOCK_TYPES[t].icon, { size: 20 })}</span>
        <div>
          <b>{BLOCK_TYPES[t].label}</b>
          <div className="pb-muted">{BLOCK_TYPES[t].hint}</div>
        </div>
      </div>
      <TextField label={t === 'welcome' || t === 'thanks' ? 'Heading' : 'Question'} value={block.title} onChange={(e) => patch({ title: e.target.value })} />
      <TextField label="Description" multiline minRows={2} maxRows={6} value={block.desc || ''} onChange={(e) => patch({ desc: e.target.value })} />
      {t === 'scale' && (
        <div className="pb-stack">
          <SegmentedControl
            label="Scale"
            size="md"
            value={String(block.max)}
            onValueChange={(v) => patch({ max: Number(v) })}
            items={[
              { value: '5', label: '1 to 5 stars' },
              { value: '7', label: '1 to 7' },
              { value: '10', label: '0 to 10' },
            ]}
          />
          <div className="pb-grid2">
            <TextField size="sm" label="Low label" value={block.low || ''} onChange={(e) => patch({ low: e.target.value })} />
            <TextField size="sm" label="High label" value={block.high || ''} onChange={(e) => patch({ high: e.target.value })} />
          </div>
        </div>
      )}
      {t === 'choice' && (
        <div className="pb-stack">
          {(block.options || []).map((o, i) => (
            <div key={o.id} className="pb-row">
              <div className="pb-grow">
                <TextField
                  size="sm"
                  label={`Option ${i + 1}`}
                  value={o.label}
                  onChange={(e) => patch({ options: block.options.map((x) => (x.id === o.id ? { ...x, label: e.target.value } : x)) })}
                />
              </div>
              <IconButton
                variant="ghost"
                size="sm"
                label={`Remove option ${i + 1}`}
                icon={<I.Trash01 />}
                disabled={block.options.length <= 2}
                onClick={() => patch({ options: block.options.filter((x) => x.id !== o.id) })}
              />
            </div>
          ))}
          <div className="pb-row">
            <Button
              variant="secondary"
              size="sm"
              icon={<I.Plus />}
              disabled={(block.options || []).length >= 8}
              onClick={() => patch({ options: [...(block.options || []), { id: uid('o'), label: '' }] })}
            >
              Add option
            </Button>
          </div>
          <Switch size="md" label="Allow several answers" checked={!!block.multiple} onCheckedChange={(v) => patch({ multiple: v })} />
        </div>
      )}
      {(t === 'task' || t === 'fivesec') && (
        <div className="pb-stack">
          <div className={t === 'task' ? 'pb-grid2' : undefined}>
            <Select
              size="sm"
              label="Prototype"
              value={block.screen}
              onValueChange={(v) => patch({ screen: v, targets: [Object.keys(SCREENS[v].targets)[0]] })}
              options={screens}
            />
            {t === 'task' && (
              <Select size="sm" label="Success when people click" value={block.targets?.[0]} onValueChange={(v) => patch({ targets: [v] })} options={targets} />
            )}
          </div>
          <div className="pb-proto pb-proto--small">
            <Screen screen={block.screen} />
          </div>
        </div>
      )}
      {!['welcome', 'thanks'].includes(t) && <Switch size="md" label="Required" checked={!!block.required} onCheckedChange={(v) => patch({ required: v })} />}
    </div>
  );
}

export function Builder({ study }) {
  const store = useStore();
  const { toast } = useToast();
  const [sel, setSel] = useState(study.blocks[0]?.id);
  const [share, setShare] = useState(false);
  const [del, setDel] = useState(null);
  const wide = useMedia('(min-width: 1240px)');
  const blocks = study.blocks;
  const block = blocks.find((b) => b.id === sel) || blocks[0];
  const setBlocks = (next) => store.update(study.id, { blocks: next });
  const patch = (p) => setBlocks(blocks.map((b) => (b.id === block.id ? { ...b, ...p } : b)));
  useEffect(() => {
    if (new URLSearchParams(location.hash.split('?')[1] || '').get('share')) setShare(true);
  }, []);
  useEffect(() => {
    setSel(study.blocks[0]?.id);
  }, [study.id]);

  const add = (type) => {
    const b = newBlock(type);
    const thanks = blocks.findIndex((x) => x.type === 'thanks');
    const next = [...blocks];
    next.splice(type === 'thanks' ? next.length : thanks >= 0 ? thanks : next.length, 0, b);
    setBlocks(next);
    setSel(b.id);
  };
  const remove = (b) => {
    const idx = blocks.indexOf(b);
    const next = blocks.filter((x) => x.id !== b.id);
    setBlocks(next);
    setSel(next[Math.min(idx, next.length - 1)]?.id);
    setDel(null);
    toast({
      message: 'Block deleted',
      action: {
        label: 'Undo',
        onClick: () => {
          setBlocks(blocks);
          setSel(b.id);
        },
      },
      duration: 4500,
    });
  };
  const options = [];
  ['Screens', 'Tests', 'Questions'].forEach((g) => {
    options.push({ type: 'group', label: g });
    Object.entries(BLOCK_TYPES)
      .filter(([, v]) => v.group === g)
      .forEach(([value, v]) => options.push({ value, label: v.label, icon: <v.icon />, details: undefined }));
  });

  return (
    <div className="pb-stack pb-stack--lg">
      <StudyHeader study={study} tab="build" onShare={() => setShare(true)} />
      <div className="pb-builder" data-wide={wide || undefined}>
        <section className="pb-panel" aria-label="Blocks">
          <div className="pb-panel__head">
            <b>Blocks</b>
            <Badge variant="secondary" size="md" type="counter" label={blocks.length} />
          </div>
          {blocks.length ? (
            <List size="md" spacing="sm" aria-label="Blocks of the study">
              {blocks.map((b, i) => (
                <ListItem
                  key={b.id}
                  active={b.id === block?.id}
                  onClick={() => setSel(b.id)}
                  icon={h(BLOCK_TYPES[b.type].icon)}
                  subtitle={BLOCK_TYPES[b.type].label}
                  control={
                    b.id !== block?.id ? undefined : (
                      <span className="pb-row pb-row--tight">
                        <IconButton
                          variant="ghost"
                          size="sm"
                          label="Move up"
                          icon={<I.ArrowUp />}
                          disabled={i === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            setBlocks(move(blocks, i, -1));
                          }}
                        />
                        <IconButton
                          variant="ghost"
                          size="sm"
                          label="Move down"
                          icon={<I.ArrowDown />}
                          disabled={i === blocks.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            setBlocks(move(blocks, i, 1));
                          }}
                        />
                        <IconButton
                          variant="ghost"
                          size="sm"
                          label="Delete the block"
                          icon={<I.Trash01 />}
                          onClick={(e) => {
                            e.stopPropagation();
                            setDel(b);
                          }}
                        />
                      </span>
                    )
                  }
                >
                  {b.title || 'Untitled'}
                </ListItem>
              ))}
            </List>
          ) : (
            <Status status="neutral" title="No blocks yet" description="Add a screen, a task or a question." />
          )}
          <Dropdown
            size="md"
            label="Add a block"
            options={options}
            value={null}
            onValueChange={add}
            trigger={(tp) => (
              <Button variant="secondary" icon={<I.Plus />} width="100%" {...tp}>
                Add a block
              </Button>
            )}
          />
          <Card padding={16} variant="muted">
            <div className="pb-stack">
              <b>Study settings</b>
              <TextField size="sm" label="Name" value={study.name} onChange={(e) => store.update(study.id, { name: e.target.value })} />
              <div className="pb-grid2">
                <NumberInput
                  size="sm"
                  label="Goal"
                  min={1}
                  max={5000}
                  value={study.goal}
                  onValueChange={(v) => store.update(study.id, { goal: Number(v) || 1 })}
                />
                <NumberInput
                  size="sm"
                  label="Minutes"
                  min={1}
                  max={60}
                  value={study.minutes}
                  onValueChange={(v) => store.update(study.id, { minutes: Number(v) || 1 })}
                />
              </div>
            </div>
          </Card>
        </section>
        <section className="pb-panel pb-panel--edit" aria-label="Block editor">
          {block ? (
            <Editor block={block} patch={patch} key={block.id} />
          ) : (
            <Status status="neutral" title="Nothing selected" description="Choose a block on the left to edit it." />
          )}
        </section>
        {wide && (
          <section className="pb-panel pb-panel--preview" aria-label="Preview">
            <div className="pb-panel__head">
              <b>Preview</b>
              <Tooltip content="Open the whole study">
                <IconButton variant="ghost" size="sm" label="Open the preview" icon={<I.LinkExternal01 />} onClick={() => go(`/run/${study.id}?preview=1`)} />
              </Tooltip>
            </div>
            {block && (
              <div className="pb-preview" key={block.id}>
                <BlockView block={block} preview onAnswer={() => {}} />
              </div>
            )}
          </section>
        )}
      </div>
      <ShareModal study={study} open={share} onClose={() => setShare(false)} />
      <AlertDialog
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        destructive
        title="Delete this block?"
        description={del ? `“${del.title || 'Untitled'}” will be removed from the study.` : ''}
        confirmLabel="Delete"
        onConfirm={() => remove(del)}
      />
    </div>
  );
}
