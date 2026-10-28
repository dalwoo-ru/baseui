import { useState, useEffect, useRef } from '../../src/react.js';
import { Button, IconButton } from '../../src/components/Button.jsx';
import { ProgressBar } from '../../src/components/ProgressBar.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Banner } from '../../src/components/Banner.jsx';
import { useToast } from '../../src/components/Toast.jsx';
import { BlockView, isAnswered } from './blocks.jsx';
import { I } from './icons.js';
import { useStore } from './store.jsx';
import { go, useMedia } from './util.js';
import { ME } from './data.jsx';

/**
 * The study as a participant takes it. From the builder it is a preview (nothing is saved);
 * from the scenarios menu it is the real thing: the answers become a response in the results.
 */
export function Runner({ id, preview }) {
  const store = useStore();
  const { toast } = useToast();
  const study = store.study(id);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState({});
  const started = useRef(Date.now());
  const saved = useRef(false);
  const isMobile = useMedia('(max-width: 767px)');
  const back = preview ? `/study/${id}/build` : `/study/${id}/results`;

  const blocks = study?.blocks || [];
  const block = blocks[i];
  const last = i === blocks.length - 1;
  const steps = blocks.filter((b) => !['welcome', 'thanks'].includes(b.type));
  const stepNo = block && steps.indexOf(block) + 1;
  const ok = block && isAnswered(block, answers[block.id]);

  useEffect(() => {
    if (!study || !last || preview || saved.current) return;
    saved.current = true;
    const device = isMobile ? 'mobile' : 'desktop';
    store.addResponse(id, {
      id: `me-${Date.now()}`,
      who: `${ME.name} (you)`,
      device,
      country: 'United States',
      at: Date.now(),
      secs: Math.round((Date.now() - started.current) / 1000),
      done: true,
      answers,
      score: null,
      mine: true,
    });
    toast({
      message: 'Your response was added to the results',
      status: 'success',
      action: { label: 'See results', onClick: () => go(`/study/${id}/results`) },
    });
  }, [last]);

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Enter' && ok && !last && !['TEXTAREA', 'BUTTON', 'A'].includes(document.activeElement?.tagName) && block.type !== 'welcome') {
        setI((x) => x + 1);
      }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [ok, last, block]);

  if (!study)
    return (
      <div className="pb-run">
        <Status status="neutral" title="Study not found" description='It may have been deleted' actionLabel="Back to studies" onAction={() => go('/')} />
      </div>
    );
  if (!blocks.length)
    return (
      <div className="pb-run">
        <Status
          status="neutral"
          title="This study is empty"
          description='Add a few blocks in the builder first'
          actionLabel="Open the builder"
          onAction={() => go(back)}
        />
      </div>
    );

  const set = (v) => setAnswers((a) => ({ ...a, [block.id]: v }));
  const replay = () => {
    setI(0);
    setAnswers({});
    started.current = Date.now();
    saved.current = false;
  };

  return (
    <div className="pb-run" data-slot="runner">
      {preview && (
        <Banner status="info" title="Preview" onClose={undefined}>
                  This is what participants see. Nothing you answer here is saved
                </Banner>
      )}
      <header className="pb-run__bar">
        <IconButton variant="ghost" size="md" label={preview ? 'Close the preview' : 'Leave the test'} icon={<I.XClose />} onClick={() => go(back)} />
        <ProgressBar value={(i / (blocks.length - 1)) * 100} size="sm" aria-label="Progress" />
        <span className="pb-muted pb-run__count">{`${i + 1} / ${blocks.length}`}</span>
      </header>
      <main className="pb-run__main">
        <div className="pb-run__card" key={block.id}>
          <BlockView
            block={block}
            answer={answers[block.id]}
            onAnswer={set}
            onNext={() => setI(i + 1)}
            step={stepNo > 0 ? `Question ${stepNo} of ${steps.length}` : undefined}
            preview={false}
          />
          {last && (
            <div className="pb-row pb-row--center">
              <Button variant="secondary" icon={<I.ClockRewind />} onClick={replay}>
                Take it again
              </Button>
              <Button variant="primary" onClick={() => go(back)}>
                {preview ? 'Back to the builder' : 'See the results'}
              </Button>
            </div>
          )}
        </div>
      </main>
      {block.type !== 'welcome' && !last && (
        <footer className="pb-run__foot">
          <Button variant="ghost" disabled={i === 0} icon={<I.ArrowLeft />} onClick={() => setI(i - 1)}>
            Back
          </Button>
          <Button variant="primary" disabled={!ok} onClick={() => setI(i + 1)}>
            Continue
          </Button>
        </footer>
      )}
    </div>
  );
}
