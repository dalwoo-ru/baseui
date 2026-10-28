import { h, useState, useEffect, useRef } from '../../src/react.js';
import { Button } from '../../src/components/Button.jsx';
import { Rating } from '../../src/components/Rating.jsx';
import { SegmentedControl } from '../../src/components/SegmentedControl.jsx';
import { ProgressBar } from '../../src/components/ProgressBar.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { RadioGroup, Checkbox } from '../../src/components/Checks.jsx';
import { TextField } from '../../src/base.jsx';
import { Screen } from './screens.jsx';
import { I } from './icons.js';
import { BLOCK_TYPES } from './data.jsx';
import { duration } from './util.js';

const Head = ({ block, step }) => (
  <div className="pb-qhead">
    {step && <span className="pb-eyebrow">{step}</span>}
    <h2 className="pb-q">{block.title || 'Untitled question'}</h2>
    {block.desc && <p className="pb-qdesc">{block.desc}</p>}
  </div>
);

/** One step of a study as a participant sees it. The same component draws the preview in the builder and the real test. */
export function BlockView({ block, answer, onAnswer, onNext, step, preview }) {
  const t = block.type;
  if (t === 'welcome' || t === 'thanks') {
    return (
      <div className="pb-center">
        <Status
          status={t === 'thanks' ? 'success' : 'accent'}
          icon={h(t === 'thanks' ? I.CheckCircle : I.Flag01, { size: 32 })}
          title={block.title || 'Untitled'}
          description={block.desc}
          actionLabel={t === 'welcome' ? 'Start' : undefined}
          onAction={t === 'welcome' && !preview ? onNext : undefined}
        />
      </div>
    );
  }
  if (t === 'scale') {
    const values = block.max === 10 ? Array.from({ length: 11 }, (_, i) => i) : Array.from({ length: block.max }, (_, i) => i + 1);
    return (
      <div className="pb-block">
        <Head block={block} step={step} />
        {block.max === 5 ? (
          <div className="pb-scale">
            <Rating label={block.title} value={answer || 0} onValueChange={onAnswer} size="lg" max={5} />
            <div className="pb-scale__ends">
              <span>{block.low}</span>
              <span>{block.high}</span>
            </div>
          </div>
        ) : (
          <div className="pb-scale">
            <SegmentedControl
              label={block.title}
              fullWidth
              size="md"
              value={answer === undefined ? undefined : String(answer)}
              onValueChange={(v) => onAnswer(Number(v))}
              items={values.map((v) => ({ value: String(v), label: String(v) }))}
            />
            <div className="pb-scale__ends">
              <span>{block.low}</span>
              <span>{block.high}</span>
            </div>
          </div>
        )}
      </div>
    );
  }
  if (t === 'choice') {
    const options = (block.options || []).map((o) => ({ value: o.id, label: o.label }));
    const picked = answer || [];
    return (
      <div className="pb-block">
        <Head block={block} step={step} />
        {block.multiple ? (
          <div className="pb-options">
            {options.map((o) => (
              <Checkbox
                key={o.value}
                label={o.label}
                checked={picked.includes(o.value)}
                onCheckedChange={(c) => onAnswer(c ? [...picked, o.value] : picked.filter((x) => x !== o.value))}
              />
            ))}
          </div>
        ) : (
          <RadioGroup title={undefined} value={picked[0] ?? null} onValueChange={(v) => onAnswer([v])} options={options} aria-label={block.title} />
        )}
        {block.multiple && <span className="pb-hint">Select all that apply</span>}
      </div>
    );
  }
  if (t === 'yesno') {
    return (
      <div className="pb-block">
        <Head block={block} step={step} />
        <div className="pb-yesno">
          <Button
            variant={answer === true ? 'primary' : 'secondary'}
            size="lg"
            icon={<I.Check />}
            onClick={() => onAnswer(true)}
            aria-pressed={answer === true}
          >
            Yes
          </Button>
          <Button
            variant={answer === false ? 'primary' : 'secondary'}
            size="lg"
            icon={<I.XClose />}
            onClick={() => onAnswer(false)}
            aria-pressed={answer === false}
          >
            No
          </Button>
        </div>
      </div>
    );
  }
  if (t === 'text') {
    return (
      <div className="pb-block">
        <Head block={block} step={step} />
        <TextField label="Your answer" multiline minRows={3} maxRows={8} value={answer || ''} onChange={(e) => onAnswer(e.target.value)} />
      </div>
    );
  }
  if (t === 'task') return <TaskBlock block={block} onAnswer={onAnswer} onNext={onNext} step={step} preview={preview} />;
  if (t === 'fivesec') return <FiveSecond block={block} answer={answer} onAnswer={onAnswer} step={step} preview={preview} />;
  return null;
}

/** A prototype task: the first click on the target ends it; a click elsewhere is a miss. */
function TaskBlock({ block, onAnswer, onNext, step, preview }) {
  const [clicks, setClicks] = useState([]);
  const [done, setDone] = useState(null);
  const start = useRef(Date.now());
  useEffect(() => {
    setClicks([]);
    setDone(null);
    start.current = Date.now();
  }, [block.id, block.screen]);
  const finish = (success, all) => {
    const result = { success, secs: Math.max(1, Math.round((Date.now() - start.current) / 1000)), misses: all.filter((c) => !c.hit).length, clicks: all };
    setDone(result);
    onAnswer(result);
  };
  const click = ({ x, y, target }) => {
    if (done) return;
    const hit = !!target && (block.targets || []).includes(target);
    const next = [...clicks, { x, y, hit }];
    setClicks(next);
    if (hit) finish(true, next);
  };
  return (
    <div className="pb-block pb-block--wide">
      <Head block={block} step={step} />
      <div className="pb-proto">
        <Screen screen={block.screen} onClick={click} clicks={done ? clicks : undefined} label="Prototype" />
      </div>
      <div className="pb-row">
        {done ? (
          <Badge variant={done.success ? 'success' : 'warning'} size="md" label={done.success ? `Done in ${duration(done.secs)}` : 'Skipped'} />
        ) : (
          <span className="pb-hint">
            {clicks.length ? `${clicks.length} ${clicks.length === 1 ? 'click' : 'clicks'}, keep looking` : 'Click on the prototype to try'}
          </span>
        )}
        {!done && (
          <Button variant="ghost" size="sm" onClick={() => finish(false, clicks)}>
            I can’t find it
          </Button>
        )}
      </div>
    </div>
  );
}

/** A screen is shown for five seconds, then it hides and the next questions follow. */
function FiveSecond({ block, answer, onAnswer, step, preview }) {
  const [phase, setPhase] = useState('ready');
  const [left, setLeft] = useState(5);
  useEffect(() => {
    setPhase('ready');
    setLeft(5);
  }, [block.id]);
  useEffect(() => {
    if (phase !== 'show') return undefined;
    if (left <= 0) {
      setPhase('done');
      onAnswer({ seen: true });
      return undefined;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left]);
  return (
    <div className="pb-block pb-block--wide">
      <Head block={block} step={step} />
      <div className="pb-proto">
        <Screen screen={block.screen} hide={phase !== 'show'} />
        {phase === 'ready' && (
          <div className="pb-cover">
            <Button variant="primary" icon={<I.Play />} onClick={() => setPhase('show')}>
              Show the screen
            </Button>
          </div>
        )}
        {phase === 'done' && (
          <div className="pb-cover">
            <span className="pb-muted">The screen is hidden</span>
          </div>
        )}
        {phase === 'show' && (
          <div className="pb-timer">
            <ProgressBar value={(left / 5) * 100} size="sm" aria-label="Time left" />
            <span>{`${left}s`}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export const blockLabel = (b) => BLOCK_TYPES[b.type].label;
/** Is the step answered enough to go on? */
export const isAnswered = (block, answer) => {
  if (!block.required || block.type === 'welcome' || block.type === 'thanks') return true;
  if (block.type === 'choice') return Array.isArray(answer) && answer.length > 0;
  if (block.type === 'text') return !!(answer && answer.trim());
  if (block.type === 'task' || block.type === 'fivesec') return !!answer;
  return answer !== undefined && answer !== null;
};
