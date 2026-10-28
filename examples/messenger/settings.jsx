import { useState } from '../../src/react.js';
import { Navbar } from '../../src/components/MobileNavigation.jsx';
import { Button, IconButton } from '../../src/components/Button.jsx';
import { Avatar } from '../../src/components/Avatar.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { Banner } from '../../src/components/Banner.jsx';
import { Breadcrumbs } from '../../src/components/Breadcrumbs.jsx';
import { Card, SelectableCard } from '../../src/components/Card.jsx';
import { CollapsibleGroup } from '../../src/components/Collapsible.jsx';
import { DatePicker } from '../../src/components/Calendar.jsx';
import { Link } from '../../src/components/Link.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { NumberInput } from '../../src/components/NumberInput.jsx';
import { ProgressBar } from '../../src/components/ProgressBar.jsx';
import { Rating } from '../../src/components/Rating.jsx';
import { SegmentedControl } from '../../src/components/SegmentedControl.jsx';
import { Slider } from '../../src/components/Slider.jsx';
import { Spinner } from '../../src/components/Spinner.jsx';
import { Table, proportional, pixel } from '../../src/components/Table.jsx';
import { Tooltip } from '../../src/components/Tooltip.jsx';
import { AlertDialog } from '../../src/components/AlertDialog.jsx';
import { Checkbox, RadioGroup, CheckboxGroup } from '../../src/components/Checks.jsx';
import { Modal, Select, Switch, TextField } from '../../src/base.jsx';
import { I } from './icons.js';
import { SESSIONS, STORAGE, WALLPAPERS } from './data.js';
import { SETTINGS_PAGES } from './lists.jsx';
import { useColorScheme } from './util.js';

const Group = ({ title, caption, children }) => (
  <section className="mm-group">
    <div>
      <div style={{ font: 'var(--baseui-Typography-Text-16-Bold)' }}>{title}</div>
      {caption && (
        <div className="mm-muted" style={{ font: 'var(--baseui-Typography-Text-14-Regular)' }}>
          {caption}
        </div>
      )}
    </div>
    {children}
  </section>
);

function Profile({ settings, update, toast }) {
  const [p, setP] = useState(settings.profile);
  const dirty = JSON.stringify(p) !== JSON.stringify(settings.profile);
  return (
    <div className="mm-stack">
      <div className="mm-profile-card">
        <Avatar name={p.name || 'A'} size="xl" tooltip={false} />
        <div className="mm-stack" style={{ gap: 8 }}>
          <Button
            variant="secondary"
            size="sm"
            icon={<I.Camera01 />}
            onClick={() => toast({ message: 'Photo upload is not part of this demo', status: 'info' })}
          >
            Change photo
          </Button>
          <Badge variant="success" label="Online" size="md" />
        </div>
      </div>
      <TextField size="sm" label="Name" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
      <TextField size="sm" label="Bio" multiline minRows={2} maxRows={4} value={p.bio} onChange={(e) => setP({ ...p, bio: e.target.value })} />
      <DatePicker
        size="sm"
        label="Birthday"
        value={p.birthday}
        onValueChange={(v) => setP({ ...p, birthday: v })}
        max={new Date().toISOString().slice(0, 10)}
        weekStartsOn={1}
        locale="en-US"
      />
      <Select
        size="sm"
        label="Status"
        value={p.status}
        onValueChange={(v) => setP({ ...p, status: v })}
        options={[
          { value: 'online', label: 'Online' },
          { value: 'away', label: 'Away' },
          { value: 'busy', label: 'Do not disturb' },
        ]}
      />
      <div className="mm-row">
        <Button
          variant="primary"
          disabled={!dirty}
          clickAction={async () => {
            await new Promise((r) => setTimeout(r, 700));
            update({ profile: p });
            toast({ message: 'Profile saved', status: 'success' });
          }}
        >
          Save changes
        </Button>
        <Button variant="ghost" disabled={!dirty} onClick={() => setP(settings.profile)}>
          Discard
        </Button>
      </div>
    </div>
  );
}

function Notifications({ settings, update, toast }) {
  const row = (key, label, subtitle) => (
    <ListItem
      key={key}
      subtitle={subtitle}
      control={<Switch size="md" aria-label={label} checked={!!settings[key]} onCheckedChange={(v) => update({ [key]: v })} />}
    >
      {label}
    </ListItem>
  );
  return (
    <div className="mm-stack" style={{ gap: 24 }}>
      <Group title="Alerts">
        <List aria-label="Alerts">
          {row('notifyMessages', 'Messages', 'From people you chat with')}
          {row('notifyGroups', 'Groups', 'Messages in group chats')}
          {row('notifyCalls', 'Calls', 'Incoming and missed calls')}
          {row('preview', 'Message preview', 'Show the text in the notification')}
        </List>
      </Group>
      <Group title="Sound">
        <RadioGroup
          title="Notification sound"
          value={settings.sound}
          onValueChange={(v) => update({ sound: v })}
          options={[
            { value: 'chime', label: 'Chime' },
            { value: 'pop', label: 'Pop' },
            { value: 'none', label: 'None' },
          ]}
        />
        <Slider label="Volume" showValue value={settings.volume} onValueChange={(v) => update({ volume: v })} disabled={settings.sound === 'none'} />
      </Group>
      <Group title="Notify me about" caption="Only for chats that are not muted">
        <CheckboxGroup
          title="Events"
          value={settings.notifyAbout}
          onValueChange={(v) => update({ notifyAbout: v })}
          options={[
            { value: 'mentions', label: 'Mentions' },
            { value: 'replies', label: 'Replies to my messages' },
            { value: 'reactions', label: 'Reactions' },
          ]}
        />
      </Group>
      <Group title="Quiet hours" caption="Mute every chat for a number of hours">
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ width: 160 }}>
            <NumberInput size="sm" label="Hours" defaultValue={8} min={1} max={24} />
          </div>
          <Button
            variant="secondary"
            size="md"
            icon={<I.BellOff01 />}
            onClick={() => toast({ message: 'Notifications are muted for 8 hours', status: 'success', action: { label: 'Undo' } })}
          >
            Mute
          </Button>
        </div>
      </Group>
    </div>
  );
}

function Privacy({ settings, update, toast }) {
  const [sessions, setSessions] = useState(SESSIONS);
  const [ending, setEnding] = useState(null);
  const columns = [
    {
      key: 'device',
      header: 'Device',
      width: proportional(3),
      renderCell: (s) => (
        <span>
          {s.device}
          {s.current && <Badge variant="success" size="md" label="This device" className="mm-badge-gap" />}
        </span>
      ),
    },
    { key: 'active', header: 'Active', width: proportional(2) },
    {
      key: 'act',
      header: '',
      width: pixel(48),
      align: 'end',
      renderCell: (s) =>
        !s.current && <IconButton variant="ghost" size="sm" label={`End session on ${s.device}`} icon={<I.LogOut01 />} onClick={() => setEnding(s)} />,
    },
  ];
  return (
    <div className="mm-stack" style={{ gap: 24 }}>
      <Banner status="info" title="End-to-end encryption">
        {'Messages here never leave your browser. Read how the real thing works in the '}
        <Link href="../../#/">documentation</Link>.
      </Banner>
      <Group title="Who can see my last seen">
        <Select
          size="sm"
          label="Last seen"
          value={settings.lastSeen}
          onValueChange={(v) => update({ lastSeen: v })}
          options={[
            { value: 'everyone', label: 'Everyone' },
            { value: 'contacts', label: 'My contacts' },
            { value: 'nobody', label: 'Nobody' },
          ]}
        />
        <List aria-label="Privacy">
          <ListItem
            subtitle="Others see when you have read their messages"
            control={<Switch size="md" aria-label="Read receipts" checked={settings.readReceipts} onCheckedChange={(v) => update({ readReceipts: v })} />}
          >
            Read receipts
          </ListItem>
          <ListItem
            subtitle="Ask for a password when you sign in"
            control={
              <Switch
                size="md"
                aria-label="Two-step verification"
                checked={settings.twoStep}
                onCheckedChange={(v) => {
                  update({ twoStep: v });
                  toast({ message: v ? 'Two-step verification is on' : 'Two-step verification is off', status: v ? 'success' : 'neutral' });
                }}
              />
            }
          >
            Two-step verification
          </ListItem>
        </List>
      </Group>
      <Group title="Active sessions">
        <Table data={sessions} columns={columns} density="compact" caption="Active sessions" />
      </Group>
      <CollapsibleGroup
        items={[
          { value: 'blocked', title: 'Blocked users', content: <span className="mm-muted">You have not blocked anyone.</span> },
          {
            value: 'data',
            title: 'My data',
            content: (
              <div className="mm-stack">
                <span className="mm-muted">Download a copy of everything this demo keeps for you in this browser.</span>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<I.Download01 />}
                  onClick={() => toast({ message: 'The export is ready (a demo)', status: 'success' })}
                >
                  Export data
                </Button>
              </div>
            ),
          },
        ]}
      />
      <AlertDialog
        open={!!ending}
        onOpenChange={(o) => !o && setEnding(null)}
        destructive
        title="End this session?"
        description={ending ? `${ending.device} will be signed out.` : ''}
        confirmLabel="End session"
        onConfirm={() => {
          setSessions((s) => s.filter((x) => x.id !== ending.id));
          setEnding(null);
          toast({ message: 'Session ended', status: 'success' });
        }}
      />
    </div>
  );
}

const WALL = {
  plain: 'var(--baseui-Background-Secondary)',
  dawn: 'linear-gradient(135deg, var(--baseui-Accent-Colors-Orange), var(--baseui-Accent-Colors-Pink))',
  ocean: 'linear-gradient(135deg, var(--baseui-Accent-Colors-Blue), var(--baseui-Accent-Colors-Blue-Light))',
  meadow: 'linear-gradient(135deg, var(--baseui-Accent-Colors-Green), var(--baseui-Accent-Colors-Green-Light))',
};
function Appearance({ settings, update }) {
  const [scheme, setScheme] = useColorScheme();
  return (
    <div className="mm-stack" style={{ gap: 24 }}>
      <Group title="Color scheme">
        <SegmentedControl
          label="Color scheme"
          value={scheme}
          onValueChange={setScheme}
          items={[
            { value: 'light', label: 'Light', icon: <I.Sun /> },
            { value: 'dark', label: 'Dark', icon: <I.Moon01 /> },
          ]}
        />
      </Group>
      <Group title="Design system theme" caption="Brand color, shape, fonts, animations, floating bars and glass">
        <Card padding={16}>
          <div className="mm-row">
            <I.Palette size={24} />
            <div className="mm-grow">Open Theme settings to restyle this app. Your choices are kept on this device.</div>
            <Button variant="primary" size="sm" href="../../#/theming/theme-settings">
              Open
            </Button>
          </div>
        </Card>
      </Group>
      <Group title="Chat wallpaper">
        <div className="mm-grid2">
          {WALLPAPERS.map((w) => (
            <SelectableCard
              key={w.value}
              label={w.label}
              checked={settings.wallpaper === w.value}
              onCheckedChange={() => update({ wallpaper: w.value })}
              padding={12}
            >
              <div className="mm-wall" style={{ background: WALL[w.value] }} />
              {w.label}
            </SelectableCard>
          ))}
        </div>
      </Group>
      <Group title="Text">
        <Slider label="Text size" showValue min={80} max={130} value={settings.textSize} onValueChange={(v) => update({ textSize: v })} />
        <RadioGroup
          title="Message density"
          value={settings.density}
          onValueChange={(v) => update({ density: v })}
          options={[
            { value: 'comfortable', label: 'Comfortable' },
            { value: 'compact', label: 'Compact' },
          ]}
        />
      </Group>
      <List aria-label="Chat options">
        <ListItem
          subtitle="Next to messages in group chats"
          control={<Switch size="md" aria-label="Avatars in groups" checked={settings.groupAvatars} onCheckedChange={(v) => update({ groupAvatars: v })} />}
        >
          Avatars in groups
        </ListItem>
      </List>
      <Group title="Preview">
        <div
          className="mm-wallpaper"
          data-wallpaper={settings.wallpaper}
          style={{ padding: 16, borderRadius: 'var(--baseui-radius-16)', display: 'flex', flexDirection: 'column', gap: 4, fontSize: `${settings.textSize}%` }}
        >
          <div className="mm-msg" data-first>
            <div className="mm-bubble">Hi! How do you like the new look?</div>
          </div>
          <div className="mm-msg" data-own>
            <div className="mm-bubble">Love it ✨</div>
          </div>
        </div>
      </Group>
    </div>
  );
}

function Storage({ toast }) {
  const [rows, setRows] = useState(STORAGE);
  const [selected, setSelected] = useState(['cache']);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const used = rows.reduce((a, r) => a + r.size, 0);
  const clearSel = rows.filter((r) => selected.includes(r.id)).reduce((a, r) => a + r.size, 0);
  const columns = [
    { key: 'name', header: 'Category', width: proportional(2) },
    { key: 'size', header: 'Size', align: 'end', width: pixel(110), renderCell: (r) => `${r.size} MB` },
  ];
  return (
    <div className="mm-stack" style={{ gap: 24 }}>
      <Group title={`${used} MB of 5 GB used`}>
        <ProgressBar value={(used / 5120) * 100} label="Storage used" size="md" />
      </Group>
      <Table
        data={rows}
        columns={columns}
        caption="Storage by category"
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={(k) => setSelected([...k])}
      />
      <div className="mm-row">
        <Button
          variant="destructive"
          icon={<I.Trash01 />}
          disabled={!clearSel || busy}
          loading={busy}
          onClick={() => setConfirm(true)}
        >{`Clear ${clearSel} MB`}</Button>
        {busy && (
          <span className="mm-row mm-muted">
            <Spinner size="sm" />
            Clearing…
          </span>
        )}
      </div>
      <AlertDialog
        open={confirm}
        onOpenChange={setConfirm}
        destructive
        title="Clear selected data?"
        description="Cached files will be downloaded again when needed."
        confirmLabel="Clear"
        onConfirm={() => {
          setConfirm(false);
          setBusy(true);
          setTimeout(() => {
            setRows((r) => r.map((x) => (selected.includes(x.id) ? { ...x, size: 0 } : x)));
            setSelected([]);
            setBusy(false);
            toast({ message: `${clearSel} MB freed`, status: 'success' });
          }, 1200);
        }}
      />
    </div>
  );
}

function Help({ toast }) {
  const [feedback, setFeedback] = useState(false);
  const [text, setText] = useState('');
  const [stars, setStars] = useState(0);
  return (
    <div className="mm-stack" style={{ gap: 24 }}>
      <CollapsibleGroup
        items={[
          {
            value: 'a',
            title: 'How do I start a group chat?',
            content: 'Press “New chat” in the Chats list, pick two or more people and give the group a name.',
          },
          {
            value: 'b',
            title: 'Where is my data stored?',
            content: 'Only in this browser. The messenger is an example without a server: chats are mock data and the settings sit in localStorage.',
          },
          {
            value: 'c',
            title: 'How do I change the look?',
            content: (
              <span>
                {'Open '}
                <Link href="../../#/theming/theme-settings">Theme settings</Link>
                {' of the design system: brand color, shape, fonts and animations apply here as well.'}
              </span>
            ),
          },
        ]}
      />
      <Group title="Rate Messenger">
        <Rating
          label="Your rating"
          value={stars}
          onValueChange={(v) => {
            setStars(v);
            toast({ message: `Thanks! ${v} of 5`, status: 'success', duration: 2500 });
          }}
        />
      </Group>
      <div className="mm-row">
        <Button variant="secondary" icon={<I.MessageSquare01 />} onClick={() => setFeedback(true)}>
          Send feedback
        </Button>
        <Tooltip content="Opens the baseui documentation">
          <Button variant="ghost" href="../../#/" icon={<I.File06 />}>
            Documentation
          </Button>
        </Tooltip>
      </div>
      <Modal
        open={feedback}
        onOpenChange={setFeedback}
        title="Send feedback"
        primaryAction={
          <Button
            variant="primary"
            disabled={!text.trim()}
            onClick={() => {
              setFeedback(false);
              setText('');
              toast({ message: 'Thank you for the feedback', status: 'success' });
            }}
          >
            Send
          </Button>
        }
        secondaryAction={
          <Button variant="secondary" onClick={() => setFeedback(false)}>
            Cancel
          </Button>
        }
      >
        <TextField size="sm" label="What can we improve?" multiline minRows={4} maxRows={8} value={text} onChange={(e) => setText(e.target.value)} />
      </Modal>
    </div>
  );
}

const PAGES = { profile: Profile, notifications: Notifications, privacy: Privacy, appearance: Appearance, storage: Storage, help: Help };

export function SettingsPage({ pageKey, isMobile, onBack, ...props }) {
  const meta = SETTINGS_PAGES.find((p) => p.key === pageKey);
  const Page = PAGES[pageKey];
  return (
    <div className="mm-pane">
      <div className="mm-pane__top">
        <Navbar title={meta.label} subtitle={meta.hint} showBack={isMobile} onBack={onBack} backLabel="Settings" />
      </div>
      <div className="mm-scroll">
        <div className="mm-page">
          {!isMobile && (
            <Breadcrumbs
              items={[
                {
                  label: 'Settings',
                  href: '#',
                  onClick: (e) => {
                    e.preventDefault();
                    onBack();
                  },
                },
                { label: meta.label },
              ]}
            />
          )}
          <Page {...props} />
        </div>
      </div>
    </div>
  );
}
