import { cx, React, useState, useEffect, useRef, useMemo } from '../../src/react.js';
const useLayoutEffect = React.useLayoutEffect;
import { Navbar } from '../../src/components/MobileNavigation.jsx';
import { Button, IconButton } from '../../src/components/Button.jsx';
import { Avatar, AvatarStatusDot } from '../../src/components/Avatar.jsx';
import { Dropdown } from '../../src/components/Dropdown.jsx';
import { Popover } from '../../src/components/Popover.jsx';
import { Tooltip } from '../../src/components/Tooltip.jsx';
import { Divider } from '../../src/components/Divider.jsx';
import { ProgressBar } from '../../src/components/ProgressBar.jsx';
import { Card } from '../../src/components/Card.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { Modal, TextField } from '../../src/base.jsx';
import { DatePicker } from '../../src/components/Calendar.jsx';
import { Select } from '../../src/base.jsx';
import { I, S } from './icons.js';
import { contactOf, ME, QUICK, EMOJI } from './data.js';
import { hhmm, fullDate, dayKey, dayLabel } from './util.js';

const nameOf = (id) => (id === 'me' ? ME.name : (contactOf(id)?.name ?? id));
export const chatTitle = (chat) => (chat.type === 'group' ? chat.name : nameOf(chat.with));
export const chatSubtitle = (chat, typing) => {
  if (typing) return 'typing…';
  if (chat.type === 'group') return `${chat.members.length + 1} members`;
  return contactOf(chat.with)?.seen ?? '';
};
export const previewOf = (msg) =>
  msg.kind === 'image' ? '📷 Photo' : msg.kind === 'file' ? `📎 ${msg.file.name}` : msg.kind === 'voice' ? '🎤 Voice message' : msg.text;

/** Avatar of a chat or a contact with the online mark. */
export function PersonAvatar({ id, name, group, size = 'md', dot = true }) {
  const c = contactOf(id);
  const nm = name ?? (group ? 'G' : c?.name);
  const status =
    dot && !group && c && c.status !== 'neutral' ? <AvatarStatusDot variant={c.status} label={c.status === 'success' ? 'Online' : 'Busy'} /> : undefined;
  return <Avatar name={nm} size={size} status={status} tooltip={false} shape={group ? 'rounded' : 'circle'} />;
}

// one tick: sent; two ticks: delivered, and read (full strength)
function Ticks({ status }) {
  const path = (d) => <path d={d} />;
  return (
    <svg
      viewBox="0 0 24 24"
      width={16}
      height={16}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label={status}
    >
      {status === 'sent' ? path('M20 6 9 17l-5-5') : [path('M17 6 8 17l-4-5'), path('m22 6-9 11')]}
    </svg>
  );
}

function Voice({ msg }) {
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  useEffect(() => {
    if (!playing) return undefined;
    const t = setInterval(
      () =>
        setPos((p) => {
          if (p >= msg.duration) {
            setPlaying(false);
            return 0;
          }
          return p + 0.25;
        }),
      250,
    );
    return () => clearInterval(t);
  }, [playing, msg.duration]);
  return (
    <div className="mm-voice">
      <IconButton
        variant="ghost"
        size="sm"
        label={playing ? 'Pause' : 'Play voice message'}
        icon={playing ? <I.PauseCircle /> : <I.PlayCircle />}
        onClick={() => setPlaying(!playing)}
        tooltip={false}
      />
      <ProgressBar value={Math.min(100, (pos / msg.duration) * 100)} aria-label="Voice message position" />
      <span className="mm-time" style={{ color: 'inherit' }}>{`0:${String(Math.round(msg.duration - pos)).padStart(2, '0')}`}</span>
    </div>
  );
}

function Bubble({ msg, own, first, group, showAvatars, chat, onAction, onReact, replied }) {
  const sender = own ? null : nameOf(msg.from);
  const actions = [
    { value: 'reply', label: 'Reply', icon: <I.CornerUpLeft /> },
    { value: 'copy', label: 'Copy text', icon: <I.Copy01 />, disabled: !msg.text },
    { value: 'forward', label: 'Forward', icon: <I.FlipForward /> },
    { type: 'group', label: 'React' },
    ...[
      ['👍', 'Like'],
      ['❤️', 'Love'],
      ['😂', 'Haha'],
      ['🔥', 'Fire'],
    ].map(([e, n]) => ({ value: `react:${e}`, label: `${e}  ${n}` })),
    { type: 'divider' },
    { value: 'delete', label: 'Delete', icon: <I.Trash01 /> },
  ];
  const body =
    msg.kind === 'image' ? (
      <div>
        <div className="mm-image" style={{ background: `linear-gradient(135deg, hsl(${msg.hue} 80% 62%), hsl(${msg.hue + 50} 75% 48%))` }}>
          {msg.caption}
        </div>
      </div>
    ) : msg.kind === 'file' ? (
      <div className="mm-file">
        <span className="mm-file__icon">
          <I.File06 size={24} />
        </span>
        <div className="mm-grow">
          <div>{msg.file.name}</div>
          <div className="mm-time" style={{ color: 'inherit', opacity: 0.8 }}>
            {msg.file.size}
          </div>
        </div>
        <IconButton variant="ghost" size="sm" label="Download" icon={<I.Download01 />} onClick={() => onAction('download', msg)} />
      </div>
    ) : msg.kind === 'voice' ? (
      <Voice msg={msg} />
    ) : null;
  const reactions = Object.entries(msg.reactions || {});
  return (
    <div className="mm-msg" data-own={own || undefined} data-first={first || undefined} id={`m-${msg.id}`}>
      {group && !own && showAvatars && <div className="mm-msg__avatar">{first && <PersonAvatar id={msg.from} size="sm" dot={false} />}</div>}
      <div className="mm-bubble">
        {group && !own && first && <div className="mm-author">{sender}</div>}
        {replied && (
          <div className="mm-quote">
            <b>{nameOf(replied.from)}</b>
            <span>{previewOf(replied)}</span>
          </div>
        )}
        {body}
        {msg.text && <span className="mm-text">{msg.text}</span>}
        <Tooltip content={fullDate(msg.time)} placement="top">
          <span className="mm-meta" data-read={msg.status === 'read' || undefined}>
            {hhmm(msg.time)}
            {own && <Ticks status={msg.status} />}
          </span>
        </Tooltip>
        {reactions.length > 0 && (
          <div className="mm-reactions">
            {reactions.map(([e, n]) => (
              <button key={e} type="button" data-mine={msg.mine?.includes(e) || undefined} aria-label={`${e} ${n}`} onClick={() => onReact(msg, e)}>
                {e} {n}
              </button>
            ))}
          </div>
        )}
      </div>
      <Dropdown
        className="mm-msg__more"
        options={actions}
        value={null}
        placement={own ? 'bottom-end' : 'bottom-start'}
        label="Message actions"
        onValueChange={(v) => (v.startsWith('react:') ? onReact(msg, v.slice(6)) : onAction(v, msg))}
        trigger={(p) => <IconButton {...p} variant="ghost" size="xsm" label="Message actions" icon={<I.DotsVertical />} tooltip={false} />}
      />
    </div>
  );
}

function Composer({ chat, draft, setDraft, replyTo, setReplyTo, onSend, onAttach, onSchedule, lastIncoming, compact }) {
  const ref = useRef(null);
  const [emoji, setEmoji] = useState(false);
  const [attach, setAttach] = useState(false);
  const empty = !draft.trim();
  const submit = () => {
    if (!empty) onSend({ text: draft.trim() });
  };
  return (
    <div
      className="mm-composer"
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey && /** @type {HTMLElement} */ (e.target).tagName === 'TEXTAREA') {
          e.preventDefault();
          submit();
        }
      }}
    >
      {replyTo && (
        <div className="mm-reply-bar">
          <div className="mm-grow">
            <b>{`Reply to ${nameOf(replyTo.from)}`}</b>
            <div className="mm-muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {previewOf(replyTo)}
            </div>
          </div>
          <IconButton variant="ghost" size="sm" label="Cancel reply" icon={<I.XClose />} onClick={() => setReplyTo(null)} />
        </div>
      )}
      {lastIncoming && empty && !replyTo && (
        <div className="mm-quick">
          {QUICK.map((q) => (
            <Button key={q} size="sm" variant="secondary" shape="circle" onClick={() => onSend({ text: q })}>
              {q}
            </Button>
          ))}
        </div>
      )}
      <div className="mm-composer__row">
        <Popover
          open={attach}
          onOpenChange={setAttach}
          placement="top-start"
          label="Attach"
          trigger={(p) => <IconButton {...p} variant="secondary" size="md" label="Attach" icon={<I.Plus />} />}
        >
          <List size="sm" aria-label="Attach">
            <ListItem
              icon={<I.Image01 />}
              onClick={() => {
                setAttach(false);
                onAttach('photo');
              }}
            >
              Photo
            </ListItem>
            <ListItem
              icon={<I.File06 />}
              onClick={() => {
                setAttach(false);
                onAttach('file');
              }}
            >
              Document
            </ListItem>
            <ListItem
              icon={<I.MarkerPin01 />}
              onClick={() => {
                setAttach(false);
                onAttach('location');
              }}
            >
              Location
            </ListItem>
          </List>
        </Popover>
        <div className="mm-composer__field">
          <TextField
            label="Message"
            floatingLabel={false}
            multiline
            minRows={1}
            maxRows={5}
            size="sm"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            startIcon={undefined}
            trailing={
              <Popover
                open={emoji}
                onOpenChange={setEmoji}
                placement="top-end"
                label="Emoji"
                trigger={(p) => <IconButton {...p} variant="ghost" size="sm" label="Emoji" icon={<I.FaceSmile />} tooltip={false} />}
              >
                <div className="mm-emoji">
                  {EMOJI.map((e) => (
                    <button
                      key={e}
                      type="button"
                      aria-label={e}
                      onClick={() => {
                        setDraft(draft + e);
                        setEmoji(false);
                      }}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </Popover>
            }
          />
        </div>
        {!empty && <IconButton variant="secondary" size="md" label="Schedule message" icon={<I.Clock />} onClick={onSchedule} />}
        <IconButton
          variant="primary"
          size="md"
          label={empty ? 'Record voice message' : 'Send'}
          icon={empty ? <I.Microphone01 /> : <I.Send01 />}
          onClick={() => (empty ? onAttach('voice') : submit())}
        />
      </div>
    </div>
  );
}

function ScheduleModal({ open, onClose, draft, onConfirm }) {
  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const [date, setDate] = useState(tomorrow);
  const [time, setTime] = useState('09:00');
  const times = ['08:00', '09:00', '12:00', '18:00', '21:00'].map((t) => ({ value: t, label: t }));
  return (
    <Modal
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="Schedule message"
      subtitle="It will be sent at the chosen time"
      primaryAction={
        <Button variant="primary" onClick={() => onConfirm(date, time)}>
          Schedule
        </Button>
      }
      secondaryAction={
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
      }
    >
      <div className="mm-stack">
        <Card padding={12}>{draft || 'Your message'}</Card>
        <DatePicker size="sm" label="Date" value={date} onValueChange={setDate} min={new Date().toISOString().slice(0, 10)} weekStartsOn={1} locale="en-US" />
        <Select size="sm" label="Time" options={times} value={time} onValueChange={setTime} />
      </div>
    </Modal>
  );
}

/** The open chat: a navbar, the messages and the composer. */
export function ChatView({ chat, typing, isMobile, onBack, onSend, onReact, onDelete, settings, infoOpen, setInfoOpen, toast, onCall }) {
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [schedule, setSchedule] = useState(false);
  const scroller = useRef(null);
  const [composerH, setComposerH] = useState(88);
  const group = chat.type === 'group';
  const contact = group ? null : contactOf(chat.with);

  useEffect(() => {
    setDraft('');
    setReplyTo(null);
  }, [chat.id]);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight });
  }, [chat.id, chat.messages.length, typing, composerH]);
  const composerRef = useRef(null);
  useLayoutEffect(() => {
    const el = composerRef.current?.querySelector('.mm-composer');
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setComposerH(el.offsetHeight));
    ro.observe(el);
    setComposerH(el.offsetHeight);
    return () => ro.disconnect();
  }, [chat.id]);

  const byId = useMemo(() => Object.fromEntries(chat.messages.map((m) => [m.id, m])), [chat.messages]);
  const rows = [];
  let prev = null;
  chat.messages.forEach((m) => {
    if (!prev || dayKey(prev.time) !== dayKey(m.time)) rows.push({ day: m.time, key: `d${dayKey(m.time)}` });
    const first = !prev || prev.from !== m.from || m.time - prev.time > 5 * 60 * 1000 || dayKey(prev.time) !== dayKey(m.time);
    rows.push({ msg: m, first, key: m.id });
    prev = m;
  });
  // one container per run of messages (same sender, close in time) and per day mark: the gap between runs is bigger than inside a run
  const blocks = [];
  rows.forEach((r) => {
    if (r.day || r.first || !blocks.length) blocks.push(r.day ? r : { key: `run${r.key}`, run: [r] });
    else blocks[blocks.length - 1].run.push(r);
  });

  const act = (what, msg) => {
    if (what === 'reply') setReplyTo(msg);
    else if (what === 'copy') {
      try {
        navigator.clipboard?.writeText(msg.text);
      } catch {
        /* clipboard unavailable */
      }
      toast({ message: 'Text copied', status: 'success', duration: 2500 });
    } else if (what === 'forward') toast({ message: 'Forwarding is not part of this demo', status: 'info' });
    else if (what === 'download') toast({ message: `Downloading ${msg.file.name}…`, status: 'info', duration: 2500 });
    else if (what === 'delete') onDelete(msg);
  };
  const send = (payload) => {
    onSend(chat.id, { ...payload, replyTo: replyTo?.id ?? null });
    setDraft('');
    setReplyTo(null);
  };
  const attach = (kind) => {
    if (kind === 'photo') send({ kind: 'image', caption: 'Photo', hue: Math.floor(Math.random() * 300) });
    else if (kind === 'file') send({ kind: 'file', file: { name: 'Document.pdf', size: '1.1 MB' } });
    else if (kind === 'voice') send({ kind: 'voice', duration: 8 + Math.floor(Math.random() * 20) });
    else send({ text: '📍 Shared location: Dolores Park, San Francisco' });
  };
  const last = chat.messages[chat.messages.length - 1];

  return (
    <div className="mm-chat">
      <div className="mm-chat__col mm-wallpaper">
        <div className="mm-pane__top">
          <Navbar
            title={chatTitle(chat)}
            subtitle={chatSubtitle(chat, typing)}
            showBack={isMobile}
            onBack={onBack}
            backLabel="Chats"
            actions={[
              { icon: <I.Phone size={24} />, label: 'Call', onClick: () => onCall(chat) },
              {
                icon: infoOpen && !isMobile ? <S.InfoCircle size={24} /> : <I.InfoCircle size={24} />,
                label: 'Chat info',
                onClick: () => setInfoOpen(!infoOpen),
              },
            ]}
          />
        </div>
        <div
          className="mm-messages"
          ref={scroller}
          style={{ '--mm-composer-h': `${composerH + 8}px` }}
          role="log"
          aria-label={`Messages with ${chatTitle(chat)}`}
        >
          {blocks.map((b) =>
            b.day ? (
              <div key={b.key} className="mm-day">
                <Divider label={dayLabel(b.day)} />
              </div>
            ) : (
              <div key={b.key} className="mm-run">
                {b.run.map((r) => (
                  <Bubble
                    key={r.key}
                    msg={r.msg}
                    own={r.msg.from === 'me'}
                    first={r.first}
                    group={group}
                    showAvatars={settings.groupAvatars}
                    chat={chat}
                    onAction={act}
                    onReact={onReact}
                    replied={r.msg.replyTo ? byId[r.msg.replyTo] : null}
                  />
                ))}
              </div>
            ),
          )}
          {typing && (
            <div className="mm-run">
              <div className="mm-msg" data-first>
                <div className="mm-bubble">
                  <span className="mm-typing" aria-label="typing">
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
        <div ref={composerRef}>
          <Composer
            chat={chat}
            draft={draft}
            setDraft={setDraft}
            replyTo={replyTo}
            setReplyTo={setReplyTo}
            onSend={send}
            onAttach={attach}
            onSchedule={() => setSchedule(true)}
            lastIncoming={last && last.from !== 'me'}
          />
        </div>
        <ScheduleModal
          open={schedule}
          onClose={() => setSchedule(false)}
          draft={draft}
          onConfirm={(date, time) => {
            setSchedule(false);
            toast({ message: `Message scheduled for ${date} at ${time}`, status: 'success', action: { label: 'Undo' } });
            setDraft('');
          }}
        />
      </div>
    </div>
  );
}
