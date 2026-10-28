import { useState, useEffect } from '../../src/react.js';
import { Button, IconButton } from '../../src/components/Button.jsx';
import { Avatar, AvatarGroup, AvatarGroupOverflow } from '../../src/components/Avatar.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { Tabs, TabList, Tab, TabPanel } from '../../src/components/Tabs.jsx';
import { Table, proportional, pixel } from '../../src/components/Table.jsx';
import { CollapsibleGroup } from '../../src/components/Collapsible.jsx';
import { AlertDialog } from '../../src/components/AlertDialog.jsx';
import { Rating } from '../../src/components/Rating.jsx';
import { Spinner } from '../../src/components/Spinner.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Grid } from '../../src/components/Layout.jsx';
import { Modal, TextField, Switch, CheckboxGroup } from '../../src/base.jsx';
import { Checkbox } from '../../src/components/Checks.jsx';
import { I } from './icons.js';
import { CONTACTS, FILES, contactOf } from './data.js';
import { PersonAvatar, chatTitle, chatSubtitle } from './chat.jsx';

/** The info of a chat: about, media, files and members. Used as the right column on a wide screen and in a sheet on a phone. */
export function InfoContent({ chat, onToggle, onDelete, onCall, toast }) {
  const group = chat.type === 'group';
  const [confirm, setConfirm] = useState(false);
  const members = group ? chat.members : [];
  const files = FILES.slice(0, group ? 5 : 3);
  const columns = [
    { key: 'name', header: 'Name', width: proportional(3), sortable: true },
    { key: 'size', header: 'Size', width: pixel(92), align: 'end', renderCell: (f) => <span style={{ whiteSpace: 'nowrap' }}>{f.size}</span> },
  ];
  return (
    <div className="mm-info__scroll">
      <div className="mm-center">
        <PersonAvatar id={chat.with} group={group} size="xl" />
        <div className="mm-center__name">
          <h2>{chatTitle(chat)}</h2>
          <span className="mm-muted">{chatSubtitle(chat, false)}</span>
        </div>
        {group && (
          <AvatarGroup size="sm">
            {members.slice(0, 3).map((m) => (
              <Avatar key={m} name={contactOf(m).name} tooltip />
            ))}
            {members.length > 3 && <AvatarGroupOverflow count={members.length - 3} />}
          </AvatarGroup>
        )}
      </div>
      <Grid columns={3} gap={2}>
        <Button variant="secondary" icon={<I.Phone />} onClick={() => onCall(chat)} width="100%">
          Call
        </Button>
        <Button variant="secondary" icon={chat.muted ? <I.BellOff01 /> : <I.Bell01 />} onClick={() => onToggle('muted')} width="100%">
          {chat.muted ? 'Unmute' : 'Mute'}
        </Button>
        <Button variant="secondary" icon={<I.Pin01 />} onClick={() => onToggle('pinned')} width="100%">
          {chat.pinned ? 'Unpin' : 'Pin'}
        </Button>
      </Grid>
      <Tabs defaultValue="files">
        <TabList size="sm" label="Shared content" fullWidth showBadge={false}>
          <Tab value="media" icon={<I.Image01 />}>
            Media
          </Tab>
          <Tab value="files" icon={<I.File06 />} counter={files.length}>
            Files
          </Tab>
          {group && (
            <Tab value="members" icon={<I.Users01 />} counter={members.length}>
              People
            </Tab>
          )}
        </TabList>
        <TabPanel value="media">
          <div className="mm-media" style={{ marginTop: 12 }}>
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} style={{ background: `linear-gradient(135deg, hsl(${(i * 47 + 20) % 360} 75% 62%), hsl(${(i * 47 + 80) % 360} 70% 50%))` }} />
            ))}
          </div>
        </TabPanel>
        <TabPanel value="files">
          <div>
            <Table
              data={files}
              columns={columns}
              density="compact"
              caption="Shared files"
              hoverable
              onRowClick={(f) => toast({ message: `Opening ${f.name}…`, status: 'info', duration: 2500 })}
            />
          </div>
        </TabPanel>
        {group && (
          <TabPanel value="members">
            <List size="sm" spacing="sm" aria-label="Members">
              {members.map((id) => (
                <ListItem key={id} avatar={<PersonAvatar id={id} size="sm" />} subtitle={contactOf(id).bio}>
                  {contactOf(id).name}
                </ListItem>
              ))}
            </List>
          </TabPanel>
        )}
      </Tabs>
      <CollapsibleGroup
        multiple
        defaultValue={['notify']}
        items={[
          {
            value: 'notify',
            title: 'Notifications',
            content: (
              <div className="mm-stack">
                <Switch size="md" label="Mute notifications" checked={!!chat.muted} onCheckedChange={() => onToggle('muted')} />
                <Switch size="md" label="Pin to the top" checked={!!chat.pinned} onCheckedChange={() => onToggle('pinned')} />
              </div>
            ),
          },
          {
            value: 'privacy',
            title: 'Privacy',
            content: <span className="mm-muted">Messages in this chat are end-to-end encrypted (a demo, nothing leaves your browser).</span>,
          },
        ]}
      />
      <Button variant="destructive" icon={<I.Trash01 />} onClick={() => setConfirm(true)} width="100%">
        Delete chat
      </Button>
      <AlertDialog
        open={confirm}
        onOpenChange={setConfirm}
        destructive
        title="Delete this chat?"
        description={`The conversation with ${chatTitle(chat)} will be removed from this device.`}
        confirmLabel="Delete"
        onConfirm={() => {
          setConfirm(false);
          onDelete(chat.id);
        }}
      />
    </div>
  );
}

export function InfoSheet({ open, onClose, ...rest }) {
  return (
    <Modal open={open} onOpenChange={(o) => !o && onClose()} title="Chat info" keepMounted={false}>
      {rest.chat && <InfoContent {...rest} />}
    </Modal>
  );
}

/** A call: ringing, the timer, mute, end, and a rating of the quality afterwards. */
export function CallModal({ call, onClose, toast }) {
  const [phase, setPhase] = useState('ringing');
  const [secs, setSecs] = useState(0);
  const [muted, setMuted] = useState(false);
  const [stars, setStars] = useState(0);
  useEffect(() => {
    if (call) {
      setPhase('ringing');
      setSecs(0);
      setMuted(false);
      setStars(0);
    }
  }, [call]);
  useEffect(() => {
    if (!call || phase !== 'ringing') return undefined;
    const t = setTimeout(() => setPhase('live'), 1800);
    return () => clearTimeout(t);
  }, [call, phase]);
  useEffect(() => {
    if (phase !== 'live') return undefined;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  const mm = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const title = call ? call.name : '';
  return (
    <Modal
      open={!!call}
      onOpenChange={(o) => {
        if (!o) {
          setPhase('done');
        }
      }}
      title={phase === 'done' ? 'Call ended' : 'Voice call'}
      primaryAction={
        phase === 'done' ? (
          <Button
            variant="primary"
            onClick={() => {
              if (stars) toast({ message: `Thanks for rating: ${stars}/5`, status: 'success', duration: 3000 });
              onClose();
            }}
          >
            Done
          </Button>
        ) : undefined
      }
    >
      {call && (
        <div className="mm-call">
          <PersonAvatar id={call.id} group={call.group} name={call.name} size="xl" dot={false} />
          <h2 style={{ margin: 0, font: 'var(--baseui-Typography-Header-24)' }}>{title}</h2>
          {phase === 'ringing' && (
            <div className="mm-row mm-muted">
              <Spinner size="sm" />
              Calling…
            </div>
          )}
          {phase === 'live' && (
            <div className="mm-call__timer" role="timer">
              {mm}
            </div>
          )}
          {phase === 'done' && (
            <div className="mm-stack" style={{ alignItems: 'center' }}>
              <span className="mm-muted">{`Duration ${mm}`}</span>
              <Rating label="How was the call quality?" value={stars} onValueChange={setStars} size="md" />
            </div>
          )}
          {phase !== 'done' && (
            <div className="mm-call__row">
              <IconButton
                variant={muted ? 'primary' : 'secondary'}
                size="md"
                label={muted ? 'Unmute microphone' : 'Mute microphone'}
                icon={muted ? <I.MicrophoneOff01 /> : <I.Microphone01 />}
                onClick={() => setMuted(!muted)}
              />
              <IconButton variant="destructive" size="md" label="End call" icon={<I.PhoneHangUp />} onClick={() => setPhase('done')} />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

/** A new chat or group: pick the people from the contacts. */
export function NewChatModal({ open, onClose, onCreate }) {
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState([]);
  const [name, setName] = useState('');
  useEffect(() => {
    if (open) {
      setQuery('');
      setPicked([]);
      setName('');
    }
  }, [open]);
  const list = CONTACTS.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <Modal
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="New chat"
      subtitle={picked.length > 1 ? 'A group needs a name' : 'Pick one person, or several for a group'}
      primaryAction={
        <Button variant="primary" disabled={!picked.length || (picked.length > 1 && !name.trim())} onClick={() => onCreate(picked, name.trim())}>
          {picked.length > 1 ? 'Create group' : 'Start chat'}
        </Button>
      }
      secondaryAction={
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
      }
    >
      <div className="mm-stack">
        <TextField
          size="sm"
          label="Search contacts"
          startIcon={<I.SearchLg />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          clearable
          actionLabel="Clear"
        />
        {picked.length > 0 && (
          <div className="mm-chips">
            {picked.map((id) => (
              <Badge key={id} variant="primary" size="md" label={contactOf(id).name} />
            ))}
          </div>
        )}
        {picked.length > 1 && <TextField size="sm" label="Group name" value={name} onChange={(e) => setName(e.target.value)} />}
        <div className="mm-modal-list">
          {list.length ? (
            <List size="sm" aria-label="Contacts">
              {list.map((c) => (
                <ListItem
                  key={c.id}
                  avatar={<PersonAvatar id={c.id} size="md" />}
                  subtitle={c.bio}
                  onClick={() => toggle(c.id)}
                  control={<Checkbox checked={picked.includes(c.id)} onCheckedChange={() => toggle(c.id)} aria-label={`Select ${c.name}`} />}
                >
                  {c.name}
                </ListItem>
              ))}
            </List>
          ) : (
            <Status status="neutral" title="No contacts found" description="Try a different name." />
          )}
        </div>
      </div>
    </Modal>
  );
}
