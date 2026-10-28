import { useState, useMemo } from '../../src/react.js';
import { Card } from '../../src/components/Card.jsx';
import { Badge } from '../../src/components/Badge.jsx';
import { Button } from '../../src/components/Button.jsx';
import { ProgressBar } from '../../src/components/ProgressBar.jsx';
import { SegmentedControl } from '../../src/components/SegmentedControl.jsx';
import { Tabs, TabList, Tab, TabPanel } from '../../src/components/Tabs.jsx';
import { Table, proportional, pixel } from '../../src/components/Table.jsx';
import { CollapsibleGroup } from '../../src/components/Collapsible.jsx';
import { Status } from '../../src/components/Status.jsx';
import { Grid } from '../../src/components/Layout.jsx';
import { Avatar } from '../../src/components/Avatar.jsx';
import { List, ListItem } from '../../src/components/List.jsx';
import { Modal } from '../../src/base.jsx';
import { useToast } from '../../src/components/Toast.jsx';
import { Screen } from './screens.jsx';
import { I } from './icons.js';
import { BLOCK_TYPES, DEVICES, screenLabel } from './data.jsx';
import { blockLabel } from './blocks.jsx';
import { avg, duration, pct, plural, ago, go } from './util.js';
import { useStore } from './store.jsx';

const answered = (r, b) => r.answers[b.id] !== undefined;
const questionsOf = (study) => study.blocks.filter((b) => !['welcome', 'thanks'].includes(b.type));

function Metric({ label, value, note, children }) {
  return (
    <Card padding={16} variant="muted">
      <div className="pb-metric">
        <span className="pb-muted">{label}</span>
        <b className="pb-metric__value">{value}</b>
        {note && <span className="pb-muted pb-metric__note">{note}</span>}
        {children}
      </div>
    </Card>
  );
}
const Bar = ({ label, value, total, detail }) => (
  <div className="pb-bar">
    <div className="pb-bar__top">
      <span>{label}</span>
      <span className="pb-muted">{detail ?? `${pct(value, total)}% · ${value}`}</span>
    </div>
    <ProgressBar value={pct(value, total)} size="sm" aria-label={label} />
  </div>
);

function ScaleResult({ block, list }) {
  const values = list.map((r) => r.answers[block.id]).filter((v) => v !== undefined);
  const range = block.max === 10 ? Array.from({ length: 11 }, (_, i) => i) : Array.from({ length: block.max }, (_, i) => i + 1);
  const mean = avg(values);
  const nps =
    block.max === 10 ? Math.round(((values.filter((v) => v >= 9).length - values.filter((v) => v <= 6).length) / Math.max(1, values.length)) * 100) : null;
  return (
    <div className="pb-stack">
      <div className="pb-row">
        <Badge variant="primary" size="md" label={`Average ${mean.toFixed(1)} / ${block.max}`} />
        {nps !== null && <Badge variant={nps >= 0 ? 'success' : 'error'} size="md" label={`NPS ${nps}`} />}
        <span className="pb-muted">{plural(values.length, 'answer')}</span>
      </div>
      {range.map((v) => (
        <Bar key={v} label={String(v)} value={values.filter((x) => x === v).length} total={values.length} />
      ))}
    </div>
  );
}
function ChoiceResult({ block, list }) {
  const values = list.map((r) => r.answers[block.id]).filter(Boolean);
  return (
    <div className="pb-stack">
      {(block.options || []).map((o) => (
        <Bar key={o.id} label={o.label} value={values.filter((v) => v.includes(o.id)).length} total={values.length} />
      ))}
    </div>
  );
}
function YesNoResult({ block, list }) {
  const values = list.map((r) => r.answers[block.id]).filter((v) => v !== undefined);
  return (
    <div className="pb-stack">
      <Bar label="Yes" value={values.filter(Boolean).length} total={values.length} />
      <Bar label="No" value={values.filter((v) => !v).length} total={values.length} />
    </div>
  );
}
function TextResult({ block, list }) {
  const [all, setAll] = useState(false);
  const rows = list.filter((r) => typeof r.answers[block.id] === 'string');
  if (!rows.length) return <Status status="neutral" title="No answers yet" description="Answers will appear here as people respond." />;
  return (
    <div className="pb-stack">
      <List size="md" spacing="sm" aria-label="Answers">
        {rows.slice(0, all ? 40 : 5).map((r) => (
          <ListItem key={r.id} avatar={<Avatar name={r.who.replace('(you)', '').trim()} size="sm" tooltip={false} />} subtitle={`${r.who} · ${ago(r.at)}`}>
            {r.answers[block.id]}
          </ListItem>
        ))}
      </List>
      {rows.length > 5 && (
        <Button variant="secondary" size="sm" onClick={() => setAll(!all)}>
          {all ? 'Show less' : `Show all ${rows.length}`}
        </Button>
      )}
    </div>
  );
}
function TaskResult({ block, list }) {
  const values = list.map((r) => r.answers[block.id]).filter((v) => v && v.clicks);
  const ok = values.filter((v) => v.success);
  const clicks = values.flatMap((v) => v.clicks);
  return (
    <div className="pb-stack">
      <Grid columns={3} gap={12}>
        <Metric label="Success" value={`${pct(ok.length, values.length)}%`} note={`${ok.length} of ${values.length}`} />
        <Metric label="Avg. time" value={duration(avg(ok.map((v) => v.secs)))} />
        <Metric label="Misclicks" value={avg(values.map((v) => v.misses)).toFixed(1)} note="per person" />
      </Grid>
      <div className="pb-proto pb-proto--map">
        <Screen screen={block.screen} clicks={clicks.slice(0, 400)} label={`Click map: ${screenLabel(block.screen)}`} />
      </div>
      <div className="pb-row">
        <span className="pb-legend pb-legend--hit">Hit the target</span>
        <span className="pb-legend">Missed</span>
      </div>
    </div>
  );
}
function FiveSecResult({ block, list }) {
  const seen = list.filter((r) => r.answers[block.id]?.seen).length;
  return (
    <div className="pb-stack">
      <div className="pb-row">
        <Badge variant="primary" size="md" label={`${plural(seen, 'person', 'people')} saw it for 5 seconds`} />
        <span className="pb-muted">What they remembered is in the next question.</span>
      </div>
      <div className="pb-proto pb-proto--map">
        <Screen screen={block.screen} label={screenLabel(block.screen)} />
      </div>
    </div>
  );
}
const RESULT = { scale: ScaleResult, choice: ChoiceResult, yesno: YesNoResult, text: TextResult, fivesec: FiveSecResult, task: TaskResult };

function ResponseModal({ response, study, onClose }) {
  const questions = questionsOf(study);
  const show = (b, v) => {
    if (v === undefined) return <span className="pb-muted">Skipped</span>;
    if (b.type === 'choice')
      return (v || [])
        .map((id) => b.options.find((o) => o.id === id)?.label)
        .filter(Boolean)
        .join(', ');
    if (b.type === 'yesno') return v ? 'Yes' : 'No';
    if (b.type === 'task')
      return v.success ? `Succeeded in ${duration(v.secs)}, ${plural(v.misses, 'misclick')}` : `Gave up after ${plural(v.clicks.length, 'click')}`;
    if (b.type === 'scale') return `${v} / ${b.max}`;
    if (b.type === 'fivesec' && typeof v === 'object') return 'Saw the screen';
    return String(v);
  };
  return (
    <Modal
      open={!!response}
      onOpenChange={(o) => !o && onClose()}
      title={response?.who || ''}
      subtitle={response ? `${DEVICES[response.device]} · ${response.country} · ${ago(response.at)}` : undefined}
      primaryAction={
        <Button variant="primary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {response && (
        <div className="pb-stack">
          <div className="pb-row">
            <Badge variant={response.done ? 'success' : 'warning'} size="md" label={response.done ? 'Completed' : 'Left early'} />
            <Badge variant="secondary" size="md" label={duration(response.secs)} />
            {response.score !== null && <Badge variant="primary" size="md" label={`Score ${response.score}`} />}
          </div>
          {questions.map((b) => (
            <div key={b.id} className="pb-answer">
              <span className="pb-muted">{b.title}</span>
              <div>{show(b, response.answers[b.id])}</div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}

export function Results({ study }) {
  const store = useStore();
  const { toast } = useToast();
  const [device, setDevice] = useState('all');
  const [tab, setTab] = useState('overview');
  const [open, setOpen] = useState(null);
  const all = store.responsesOf(study);
  const list = useMemo(() => all.filter((r) => device === 'all' || r.device === device), [all, device]);
  const questions = questionsOf(study);
  const done = list.filter((r) => r.done);
  const scores = list.map((r) => r.score).filter((s) => s !== null);
  const total = store.countOf(study);

  if (!all.length) {
    return (
      <Status
        status="neutral"
        icon={<I.BarChart01 size={32} />}
        title="No responses yet"
        description={
          study.status === 'draft'
            ? 'Publish the study and share the link: results appear here as people respond.'
            : 'Share the link or recruit participants from the panel.'
        }
        actionLabel={study.status === 'draft' ? 'Open the builder' : 'Share the study'}
        onAction={() => go(study.status === 'draft' ? `/study/${study.id}/build` : `/study/${study.id}/build?share=1`)}
      />
    );
  }

  const exportCsv = () => {
    const rows = [
      ['participant', 'device', 'country', 'completed', 'seconds', 'score'],
      ...list.map((r) => [r.who, r.device, r.country, r.done, r.secs, r.score ?? '']),
    ];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `${study.name}.csv` });
    a.click();
    URL.revokeObjectURL(url);
    toast({ message: `Exported ${plural(list.length, 'response')} to CSV`, status: 'success', duration: 3000 });
  };

  const columns = [
    {
      key: 'who',
      header: 'Participant',
      width: proportional(3),
      sortable: true,
      renderCell: (r) => (
        <span className="pb-who">
          <Avatar name={r.who.replace('(you)', '').trim()} size="xsm" tooltip={false} />
          {r.who}
        </span>
      ),
    },
    { key: 'device', header: 'Device', width: pixel(104), sortable: true, renderCell: (r) => DEVICES[r.device] },
    { key: 'country', header: 'Country', width: proportional(2), sortable: true, renderCell: (r) => r.country },
    { key: 'secs', header: 'Time', width: pixel(88), align: 'end', sortable: true, renderCell: (r) => duration(r.secs) },
    { key: 'score', header: 'Score', width: pixel(80), align: 'end', sortable: true, renderCell: (r) => (r.score === null ? '–' : r.score) },
    {
      key: 'done',
      header: 'Status',
      width: pixel(120),
      renderCell: (r) => <Badge variant={r.done ? 'success' : 'warning'} size="sm" label={r.done ? 'Completed' : 'Left early'} />,
    },
    { key: 'at', header: 'When', width: pixel(110), align: 'end', sortable: { sortKey: 'at' }, renderCell: (r) => ago(r.at) },
  ];

  const worst = [...questions.filter((b) => b.type === 'scale')]
    .map((b) => ({ b, m: avg(list.map((r) => r.answers[b.id]).filter((v) => v !== undefined)) / b.max }))
    .sort((a, b) => a.m - b.m)[0];
  const task = questions.find((b) => b.type === 'task');
  const taskVals = task ? list.map((r) => r.answers[task.id]).filter((v) => v?.clicks) : [];

  return (
    <div className="pb-stack pb-stack--lg">
      <div className="pb-toolbar">
        <SegmentedControl
          label="Device"
          size="md"
          value={device}
          onValueChange={setDevice}
          items={[
            { value: 'all', label: 'All devices' },
            { value: 'desktop', label: 'Desktop' },
            { value: 'mobile', label: 'Mobile' },
          ]}
        />
        <span className="pb-grow" />
        <Button variant="secondary" icon={<I.Download01 />} onClick={exportCsv}>
          Export CSV
        </Button>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabList label="Results" size="md">
          <Tab value="overview" icon={<I.PieChart01 />}>
            Overview
          </Tab>
          <Tab value="questions" icon={<I.Rows01 />} counter={questions.length}>
            Questions
          </Tab>
          <Tab value="responses" icon={<I.Users01 />} counter={list.length}>
            Responses
          </Tab>
        </TabList>
        <TabPanel value="overview">
          <div className="pb-stack pb-stack--lg">
            <Grid columns="repeat(auto-fit, minmax(190px, 1fr))" gap={12}>
              <Metric label="Responses" value={String(list.length)} note={`Goal ${study.goal}`}>
                <ProgressBar value={Math.min(100, pct(total, study.goal))} size="sm" aria-label="Progress to goal" />
              </Metric>
              <Metric label="Completion rate" value={`${pct(done.length, list.length)}%`} note={`${done.length} finished`} />
              <Metric label="Avg. duration" value={duration(avg(done.map((r) => r.secs)))} />
              <Metric
                label="Usability score"
                value={scores.length ? String(Math.round(avg(scores))) : '–'}
                note={scores.length ? 'out of 100' : 'No scale questions'}
              />
            </Grid>
            <Card padding={16}>
              <div className="pb-stack">
                <b>Where people drop off</b>
                {questions.map((b, i) => (
                  <Bar key={b.id} label={`${i + 1}. ${b.title}`} value={list.filter((r) => answered(r, b)).length} total={list.length} />
                ))}
              </div>
            </Card>
            <Card padding={16} variant="blue">
              <div className="pb-stack">
                <div className="pb-row">
                  <I.Stars01 size={20} />
                  <b>Highlights</b>
                </div>
                <ul className="pb-list">
                  {task && taskVals.length > 0 && (
                    <li>{`${pct(taskVals.filter((v) => v.success).length, taskVals.length)}% completed “${task.title}”, ${avg(taskVals.map((v) => v.misses)).toFixed(1)} misclicks on average.`}</li>
                  )}
                  {worst && <li>{`“${worst.b.title}” is the lowest rated question (${Math.round(worst.m * 100)}% of the maximum).`}</li>}
                  <li>{`${pct(done.length, list.length)}% finished the study; the median takes ${duration(avg(done.map((r) => r.secs)))}.`}</li>
                </ul>
              </div>
            </Card>
          </div>
        </TabPanel>
        <TabPanel value="questions">
          <div style={{ marginTop: 8 }}>
            <CollapsibleGroup
              multiple
              defaultValue={[questions[0]?.id]}
              items={questions.map((b, i) => {
                const Part = RESULT[b.type];
                return {
                  value: b.id,
                  title: (
                    <span className="pb-row">
                      <span className="pb-muted">{`${i + 1}.`}</span>
                      {b.title}
                      <Badge variant="secondary" size="sm" label={blockLabel(b)} />
                    </span>
                  ),
                  content: <Part block={b} list={list} />,
                };
              })}
            />
          </div>
        </TabPanel>
        <TabPanel value="responses">
          <div style={{ marginTop: 8 }}>
            <Table
              data={list}
              columns={columns}
              caption="Responses"
              density="balanced"
              hoverable
              defaultSort={{ key: 'at', direction: 'desc' }}
              onRowClick={setOpen}
              maxHeight={520}
              stickyHeader
            />
          </div>
        </TabPanel>
      </Tabs>
      <ResponseModal response={open} study={study} onClose={() => setOpen(null)} />
    </div>
  );
}
