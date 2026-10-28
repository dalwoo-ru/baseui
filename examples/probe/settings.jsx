import { useState } from '../../src/react.js';
import { Button } from '../../src/components/Button.jsx';
import { Card, SelectableCard } from '../../src/components/Card.jsx';
import { Avatar } from '../../src/components/Avatar.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { ProgressBar } from '../../src/components/ProgressBar.jsx';
import { Tabs, TabList, Tab, TabPanel } from '../../src/components/Tabs.jsx';
import { Table, proportional, pixel } from '../../src/components/Table.jsx';
import { AlertDialog } from '../../src/components/AlertDialog.jsx';
import { Divider } from '../../src/components/Divider.jsx';
import { Link } from '../../src/components/Link.jsx';
import { Modal, TextField, Select, Switch } from '../../src/base.jsx';
import { useToast } from '../../src/components/Toast.jsx';
import { I } from './icons.js';
import { TEAM, ME } from './data.jsx';
import { go } from './util.js';
import { useStore } from './store.jsx';

const ROLES = [
  { value: 'owner', label: 'Owner' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];
const PLANS = [
  { id: 'free', name: 'Free', price: '$0', points: ['1 active study', '10 responses a month'] },
  { id: 'team', name: 'Team', price: '$49', points: ['Unlimited studies', '500 responses a month', 'Click maps'] },
  { id: 'business', name: 'Business', price: '$199', points: ['Unlimited everything', 'SSO and audit log', 'Priority support'] },
];

function Section({ title, hint, children }) {
  return (
    <section className="pb-stack">
      <div>
        <h3 className="pb-h3">{title}</h3>
        {hint && <div className="pb-muted">{hint}</div>}
      </div>
      {children}
    </section>
  );
}

export function Settings() {
  const store = useStore();
  const { toast } = useToast();
  const [name, setName] = useState('Northwind Studio');
  const [team, setTeam] = useState(TEAM);
  const [plan, setPlan] = useState('team');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [reset, setReset] = useState(false);
  const { prefs, setPrefs } = store;
  const columns = [
    {
      key: 'name',
      header: 'Member',
      width: proportional(3),
      renderCell: (m) => (
        <span className="pb-who">
          <Avatar name={m.name} size="sm" tooltip={false} />
          <span className="pb-name">
            <b>{m.name === ME.name ? `${m.name} (you)` : m.name}</b>
            <span className="pb-muted">{m.email}</span>
          </span>
        </span>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      width: pixel(168),
      renderCell: (m) => (
        <Select
          size="sm"
          label="Role"
          value={m.role}
          disabled={m.id === ME.id}
          onValueChange={(v) => {
            setTeam(team.map((x) => (x.id === m.id ? { ...x, role: v } : x)));
            toast({ message: `${m.name} is now ${v}`, status: 'success', duration: 2500 });
          }}
          options={ROLES}
        />
      ),
    },
  ];
  return (
    <div className="pb-stack pb-stack--lg">
      <div className="pb-stack pb-stack--tight">
        <h1 className="pb-h1">Settings</h1>
        <span className="pb-muted">Workspace, team and plan.</span>
      </div>
      <Tabs defaultValue="general">
        <TabList label="Settings" size="md">
          <Tab value="general" icon={<I.Settings02 />}>
            General
          </Tab>
          <Tab value="team" icon={<I.Users01 />} counter={team.length}>
            Team
          </Tab>
          <Tab value="plan" icon={<I.CreditCard01 />}>
            Plan
          </Tab>
        </TabList>
        <TabPanel value="general">
          <div className="pb-stack pb-stack--lg pb-narrow">
            <Section title="Workspace">
              <TextField label="Workspace name" value={name} onChange={(e) => setName(e.target.value)} />
              <div className="pb-grid2">
                <Select
                  label="Language"
                  value={prefs.language}
                  onValueChange={(v) => setPrefs({ language: v })}
                  options={[
                    { value: 'en', label: 'English' },
                    { value: 'de', label: 'Deutsch' },
                    { value: 'fr', label: 'Français' },
                  ]}
                />
                <Select
                  label="Time zone"
                  value={prefs.timezone}
                  onValueChange={(v) => setPrefs({ timezone: v })}
                  options={[
                    { value: 'utc', label: 'UTC' },
                    { value: 'cet', label: 'Central Europe (CET)' },
                    { value: 'est', label: 'US Eastern (EST)' },
                  ]}
                />
              </div>
            </Section>
            <Divider />
            <Section title="Notifications" hint="Choose what lands in your inbox.">
              <Switch size="md" label="Email me when a study gets a new response" checked={prefs.emailNew} onCheckedChange={(v) => setPrefs({ emailNew: v })} />
              <Switch size="md" label="Weekly digest of all studies" checked={prefs.emailDigest} onCheckedChange={(v) => setPrefs({ emailDigest: v })} />
              <Switch size="md" label="Post updates to Slack" checked={prefs.slack} onCheckedChange={(v) => setPrefs({ slack: v })} />
            </Section>
            <Divider />
            <Section title="Privacy">
              <Switch size="md" label="Hide participant names from viewers" checked={prefs.anonymize} onCheckedChange={(v) => setPrefs({ anonymize: v })} />
            </Section>
            <Divider />
            <Section title="Appearance" hint="The brand color, shape, fonts, animations, floating bars and glass follow the design system theme.">
              <div>
                <Button variant="secondary" href="../../#/theming/theme-settings" icon={<I.Settings01 />}>
                  Open the theme settings
                </Button>
              </div>
            </Section>
            <Divider />
            <Section title="Demo data" hint="Everything here is mock data kept in this browser.">
              <div>
                <Button variant="destructive" icon={<I.ClockRewind />} onClick={() => setReset(true)}>
                  Reset the demo
                </Button>
              </div>
            </Section>
          </div>
        </TabPanel>
        <TabPanel value="team">
          <div className="pb-stack">
            <div className="pb-row">
              <span className="pb-grow pb-muted">{`${team.length} people have access`}</span>
              <Button variant="primary" icon={<I.UsersPlus />} onClick={() => setInviteOpen(true)}>
                Invite a teammate
              </Button>
            </div>
            <Table data={team} columns={columns} caption="Team" density="spacious" />
          </div>
        </TabPanel>
        <TabPanel value="plan">
          <div className="pb-stack pb-stack--lg">
            <Card padding={16} variant="muted">
              <div className="pb-stack">
                <b>Usage this month</b>
                <ProgressBar value={62} size="md" label="Responses · 310 of 500" aria-label="Responses" />
                <ProgressBar value={40} size="md" label="Active studies · 2 of 5" aria-label="Studies" />
              </div>
            </Card>
            <div className="pb-cards">
              {PLANS.map((p) => (
                <SelectableCard
                  key={p.id}
                  label={`${p.name} plan`}
                  checked={plan === p.id}
                  onCheckedChange={() => {
                    setPlan(p.id);
                    toast({ message: `Switched to the ${p.name} plan`, status: 'success', duration: 2500 });
                  }}
                  padding={20}
                >
                  <div className="pb-stack pb-stack--tight">
                    <div className="pb-row">
                      <b className="pb-h3 pb-grow">{p.name}</b>
                      {plan === p.id && <Badge variant="primary" size="md" label="Current" />}
                    </div>
                    <div>
                      <b className="pb-price">{p.price}</b>
                      <span className="pb-muted">{' / month'}</span>
                    </div>
                    <ul className="pb-list">
                      {p.points.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                </SelectableCard>
              ))}
            </div>
          </div>
        </TabPanel>
      </Tabs>
      <Modal
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        title="Invite a teammate"
        primaryAction={
          <Button
            variant="primary"
            disabled={!/.+@.+\..+/.test(email)}
            onClick={() => {
              setTeam([...team, { id: email, name: email.split('@')[0], email, role: 'viewer' }]);
              setInviteOpen(false);
              setEmail('');
              toast({ message: 'Invitation sent', status: 'success', duration: 2500 });
            }}
          >
            Send invitation
          </Button>
        }
        secondaryAction={
          <Button variant="secondary" onClick={() => setInviteOpen(false)}>
            Cancel
          </Button>
        }
      >
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          status={email && !/.+@.+\..+/.test(email) ? 'error' : undefined}
          caption={email && !/.+@.+\..+/.test(email) ? 'Enter a valid email' : 'They join as a viewer'}
        />
      </Modal>
      <AlertDialog
        open={reset}
        onOpenChange={setReset}
        destructive
        title="Reset the demo?"
        description="Your changes and the studies you created will be removed, the demo data comes back."
        confirmLabel="Reset"
        onConfirm={() => {
          store.reset();
          setReset(false);
          toast({ message: 'Demo data restored', status: 'success', duration: 2500 });
          go('/');
        }}
      />
    </div>
  );
}
