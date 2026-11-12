import { useState } from '../../../src/react.js';
import { IconButton } from '../../../src/components/Button.jsx';
import { Popover } from '../../../src/components/Popover.jsx';
import { Button } from '../../../src/components/Button.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { EMOJIS } from './core.js';

/** The emoji of a topic or a hypothesis, before its name; nothing when there is none. */
/** The picture of an emoji: Fluent Emoji (3D) of Microsoft, a file named by the code points (`assets/emoji/1f4a1.png`). */
const fileOf = (e) => `assets/emoji/${[...e].map((c) => c.codePointAt(0).toString(16)).filter((x) => x !== 'fe0f').join('-')}.png`;
export function Emoji({ value, className = 'vd-emoji' }) {
  return value ? <img className={className} src={fileOf(value)} alt="" aria-hidden="true" width="20" height="20" /> : null;
}

/** A name with its emoji, for a place that shows only text. */
export const withEmoji = (emoji, name) => (emoji ? `${emoji} ${name}` : name);

/** The choice of an emoji: a button that shows the current one (or a smile), and a panel with the emoji to choose from; "No emoji" takes it back. */
export function EmojiPicker({ value, onChange, size = 'lg', ...rest }) {
  const [open, setOpen] = useState(false);
  const pick = (e) => { onChange(e); setOpen(false); };
  return (
    <Popover
      open={open} onOpenChange={setOpen} label="Эмодзи" placement="bottom-start" panelClassName="vd-emoji__panel"
      trigger={(props) => (
        <IconButton
          variant="secondary" size={size} label="Выбрать эмодзи" {...props}
          icon={value ? <Emoji value={value} className="vd-emoji__img" /> : <Icon name="FaceHappy" size={24} />}
          {...rest}
        />
      )}
    >
      <div className="vd-emoji__grid" role="group" aria-label="Эмодзи">
        {EMOJIS.map((e) => (
          <IconButton key={e} variant={e === value ? 'secondary' : 'ghost'} size="sm" label={e} icon={<Emoji value={e} className="vd-emoji__img" />} onClick={() => pick(e)} />
        ))}
      </div>
      {value && <Button variant="ghost" size="sm" label="Без эмодзи" onClick={() => pick(null)} />}
    </Popover>
  );
}
