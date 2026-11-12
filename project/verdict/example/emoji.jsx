import { useState } from '../../../src/react.js';
import { IconButton } from '../../../src/components/Button.jsx';
import { Popover } from '../../../src/components/Popover.jsx';
import { Button } from '../../../src/components/Button.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { EMOJIS } from './core.js';

/** The emoji of a topic or a hypothesis, before its name; nothing when there is none. */
export function Emoji({ value }) {
  return value ? <span className="vd-emoji" aria-hidden="true">{value}</span> : null;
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
          icon={value ? <span className="vd-emoji__current">{value}</span> : <Icon name="FaceHappy" size={24} />}
          {...rest}
        />
      )}
    >
      <div className="vd-emoji__grid" role="group" aria-label="Эмодзи">
        {EMOJIS.map((e) => (
          <IconButton key={e} variant={e === value ? 'secondary' : 'ghost'} size="sm" label={e} icon={<span className="vd-emoji__current">{e}</span>} onClick={() => pick(e)} />
        ))}
      </div>
      {value && <Button variant="ghost" size="sm" label="Без эмодзи" onClick={() => pick(null)} />}
    </Popover>
  );
}
