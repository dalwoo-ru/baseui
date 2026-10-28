import { h, useState, useMemo } from '../../src/react.js';
import { Navbar, BottomBar } from '../../src/components/MobileNavigation.jsx';
import { Button, IconButton } from '../../src/components/Button.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { SegmentedControl } from '../../src/components/SegmentedControl.jsx';
import { Skeleton } from '../../src/components/Skeleton.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Pagination } from '../../src/components/Pagination.jsx';
import { ClickableCard } from '../../src/components/Card.jsx';
import { Avatar } from '../../src/components/Avatar.jsx';
import { Link } from '../../src/components/Link.jsx';
import { Divider } from '../../src/components/Divider.jsx';
import { HStack } from '../../src/components/Layout.jsx';
import { TextField } from '../../src/base.jsx';
import { I, S } from './icons.js';
import { CONTACTS, CALLS, contactOf } from './data.js';
import { PersonAvatar, chatTitle, previewOf } from './chat.jsx';
import { listTime } from './util.js';

const top = (n) => ({ className: 'mm-pane__top' });
export const SETTINGS_PAGES = [
  { key: 'profile', label: 'Profile', icon: I.UserCircle, hint: 'Name, bio, birthday' },
  { key: 'notifications', label: 'Notifications', icon: I.Bell01, hint: 'Sounds, previews, mentions' },
  { key: 'privacy', label: 'Privacy and security', icon: I.Lock01, hint: 'Last seen, devices' },
  { key: 'appearance', label: 'Appearance', icon: I.Palette, hint: 'Theme, wallpaper, text size' },
  { key: 'storage', label: 'Storage', icon: I.Database01, hint: 'Cache, media, files' },
  { key: 'help', label: 'Help', icon: I.HelpCircle, hint: 'FAQ and feedback' },
];

function ChatSkeleton() {
  return (
    <div className="mm-pad" aria-busy="true" aria-label="Loading chats">
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} className="mm-row" style={{ padding: '10px 0' }}>
          <Skeleton variant="circle" width={48} height={48} />
          <div className="mm-grow">
            <Skeleton width="45%" />
            <Skeleton width="80%" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChatsSection({ chats, typing, activeId, onOpen, onNew, onReadAll, loading, unread }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      chats
        .filter((c) => (filter === 'unread' ? c.unread > 0 : filter === 'groups' ? c.type === 'group' : true))
        .filter((c) => !q || chatTitle(c).toLowerCase().includes(q) || c.messages.some((m) => m.text?.toLowerCase().includes(q)))
        .sort((a, b) => b.messages[b.messages.length - 1].time - a.messages[a.messages.length - 1].time),
    [chats, filter, q],
  );
  const pinned = shown.filter((c) => c.pinned),
    rest = shown.filter((c) => !c.pinned);
  const row = (c) => {
    const last = c.messages[c.messages.length - 1];
    const isTyping = typing[c.id];
    return (
      <ListItem
        key={c.id}
        active={c.id === activeId}
        onClick={() => onOpen(c.id)}
        avatar={<PersonAvatar id={c.with} group={c.type === 'group'} name={c.type === 'group' ? c.name : undefined} size="lg" />}
        subtitle={
          isTyping ? 'typing…' : `${last.from === 'me' ? 'You: ' : c.type === 'group' ? `${contactOf(last.from)?.name.split(' ')[0]}: ` : ''}${previewOf(last)}`
        }
        details={
          <div className="mm-details">
            <span className="mm-time">{listTime(last.time)}</span>
            {c.unread > 0 ? (
              <Badge type="counter" size="md" variant={c.muted ? 'secondary' : 'primary'} label={c.unread} />
            ) : c.pinned ? (
              <I.Pin01 size={16} aria-label="Pinned" />
            ) : null}
          </div>
        }
      >
        {chatTitle(c)}
      </ListItem>
    );
  };
  return (
    <div className="mm-pane">
      <div {...top()}>
        <Navbar
          title="Chats"
          subtitle={unread ? `${unread} unread` : 'All caught up'}
          showBack={false}
          actions={[
            { icon: <I.CheckDone01 size={24} />, label: 'Mark all as read', onClick: onReadAll, disabled: !unread },
            { icon: h(I.Edit05 ?? I.Edit01, { size: 24 }), label: 'New chat', onClick: onNew },
          ]}
        />
      </div>
      <div className="mm-scroll">
        <div className="mm-tools">
          <TextField
            size="sm"
            label="Search"
            startIcon={<I.SearchLg />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            clearable
            actionLabel="Clear search"
          />
          <SegmentedControl
            label="Filter chats"
            fullWidth
            size="md"
            value={filter}
            onValueChange={setFilter}
            items={[
              { value: 'all', label: 'All' },
              { value: 'unread', label: 'Unread', counter: unread || undefined },
              { value: 'groups', label: 'Groups' },
            ]}
          />
        </div>
        {loading ? (
          <ChatSkeleton />
        ) : shown.length === 0 ? (
          <div className="mm-pad">
            <Status
              status="neutral"
              title="Nothing found"
              description={q ? `No chats match “${query}”.` : 'No chats in this filter.'}
              actionLabel={q ? 'Clear search' : 'New chat'}
              actionVariant="secondary"
              onAction={q ? () => setQuery('') : onNew}
            />
          </div>
        ) : (
          <div className="mm-pad">
            {pinned.length > 0 && (
              <List title="Pinned" divider={rest.length > 0} aria-label="Pinned chats">
                {pinned.map(row)}
              </List>
            )}
            {rest.length > 0 && (
              <List title={pinned.length ? 'All chats' : undefined} aria-label="Chats">
                {rest.map(row)}
              </List>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function CallsSection({ onCall }) {
  const [filter, setFilter] = useState('all');
  const missed = CALLS.filter((c) => c.kind === 'missed').length;
  const list = CALLS.filter((c) => filter === 'all' || c.kind === 'missed');
  const icon = { incoming: I.PhoneIncoming02, outgoing: I.PhoneOutgoing02, missed: I.PhoneX };
  return (
    <div className="mm-pane">
      <div {...top()}>
        <Navbar
          title="Calls"
          subtitle={missed ? `${missed} missed` : undefined}
          showBack={false}
          actions={[{ icon: <I.PhonePlus size={24} />, label: 'New call', onClick: () => onCall({ id: 'maya', name: 'Maya Chen' }) }]}
        />
      </div>
      <div className="mm-scroll">
        <div className="mm-tools">
          <SegmentedControl
            label="Filter calls"
            fullWidth
            size="md"
            value={filter}
            onValueChange={setFilter}
            items={[
              { value: 'all', label: 'All' },
              { value: 'missed', label: 'Missed', counter: missed },
            ]}
          />
        </div>
        <div className="mm-pad">
          {list.length ? (
            <List aria-label="Call history">
              {list.map((c) => {
                const person = contactOf(c.who);
                return (
                  <ListItem
                    key={c.id}
                    avatar={<PersonAvatar id={c.who} size="lg" />}
                    onClick={() => onCall({ id: c.who, name: person.name })}
                    subtitle={
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          color: c.kind === 'missed' ? 'var(--baseui-Extensions-Text-and-Icon-Error)' : undefined,
                        }}
                      >
                        {h(icon[c.kind], { size: 16 })}
                        {c.kind === 'missed' ? 'Missed' : `${c.kind === 'incoming' ? 'Incoming' : 'Outgoing'} · ${c.length}`}
                      </span>
                    }
                    details={<span className="mm-time">{listTime(Date.now() - c.minutes * 60000)}</span>}
                    control={
                      <IconButton
                        variant="ghost"
                        size="sm"
                        label={`Call ${person.name}`}
                        icon={<I.Phone />}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCall({ id: c.who, name: person.name });
                        }}
                      />
                    }
                  >
                    {person.name}
                  </ListItem>
                );
              })}
            </List>
          ) : (
            <Status status="success" title="No missed calls" description="You are all caught up." />
          )}
        </div>
      </div>
    </div>
  );
}

export function ContactsSection({ onOpenContact, onMessage, onNew }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const PAGE = 8;
  const list = CONTACTS.filter((c) => c.name.toLowerCase().includes(query.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);
  return (
    <div className="mm-pane">
      <div {...top()}>
        <Navbar
          title="Contacts"
          subtitle={`${CONTACTS.length} people`}
          showBack={false}
          actions={[{ icon: <I.UserPlus01 size={24} />, label: 'Add contact', onClick: onNew }]}
        />
      </div>
      <div className="mm-scroll">
        <div className="mm-tools">
          <TextField
            size="sm"
            label="Search contacts"
            startIcon={<I.SearchLg />}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            clearable
            actionLabel="Clear search"
          />
        </div>
        <div className="mm-pad">
          {list.length ? (
            <List aria-label="Contacts">
              {list.slice((cur - 1) * PAGE, cur * PAGE).map((c) => (
                <ListItem
                  key={c.id}
                  avatar={<PersonAvatar id={c.id} size="lg" />}
                  subtitle={c.bio}
                  onClick={() => onOpenContact(c.id)}
                  control={
                    <IconButton
                      variant="ghost"
                      size="sm"
                      label={`Message ${c.name}`}
                      icon={<I.MessageChatCircle />}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMessage(c.id);
                      }}
                    />
                  }
                >
                  {c.name}
                </ListItem>
              ))}
            </List>
          ) : (
            <Status status="neutral" title="No contacts found" description={`Nobody is called “${query}”.`} />
          )}
          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '16px 0' }}>
              <Pagination page={cur} total={pages} onPageChange={setPage} siblings={0} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SettingsSection({ page, onOpen, profile }) {
  return (
    <div className="mm-pane">
      <div {...top()}>
        <Navbar title="Settings" showBack={false} />
      </div>
      <div className="mm-scroll">
        <div className="mm-pad mm-stack" style={{ paddingTop: 8 }}>
          <ClickableCard label="Open profile" onClick={() => onOpen('profile')}>
            <div className="mm-profile-card">
              <Avatar name={profile.name} size="lg" tooltip={false} />
              <div className="mm-grow">
                <div style={{ font: 'var(--baseui-Typography-Text-16-Bold)' }}>{profile.name}</div>
                <div className="mm-muted">{profile.bio}</div>
              </div>
            </div>
          </ClickableCard>
          <List aria-label="Settings">
            {SETTINGS_PAGES.map((p) => (
              <ListItem key={p.key} icon={<p.icon />} subtitle={p.hint} active={page === p.key} onClick={() => onOpen(p.key)}>
                {p.label}
              </ListItem>
            ))}
          </List>
          <Divider />
          <div className="mm-stack">
            <Button variant="secondary" href="../../#/theming/theme-settings" icon={<I.Palette />} width="100%">
              Design system theme
            </Button>
            <span className="mm-muted" style={{ font: 'var(--baseui-Typography-Text-14-Regular)' }}>
              {'The brand color, shape, fonts, animations, floating bars and glass apply to this app as well. '}
              <Link href="../../#/">Back to the documentation</Link>.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ section, setSection, unread, missed, children }) {
  const items = [
    { value: 'chats', label: 'Chats', icon: <I.MessageChatCircle />, activeIcon: <S.MessageChatCircle />, badge: unread || undefined },
    { value: 'calls', label: 'Calls', icon: <I.Phone />, activeIcon: <S.Phone />, badge: missed || undefined },
    { value: 'contacts', label: 'Contacts', icon: <I.Users01 />, activeIcon: <S.Users01 /> },
    { value: 'settings', label: 'Settings', icon: <I.Settings02 />, activeIcon: <S.Settings02 /> },
  ];
  return (
    <aside className="mm-side" aria-label="Messenger">
      {children}
      <div className="mm-pane__bottom">
        <BottomBar items={items} value={section} onValueChange={setSection} />
      </div>
    </aside>
  );
}
