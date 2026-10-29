// The page that shows a theme pack on its theme page: a few real components on one screen, so the colors, the radius and the fonts can be judged together.
import { Card } from '../components/Card.jsx';
import { Stack } from '../components/Layout.jsx';
import { Button } from '../components/Button.jsx';
import { Badge } from '../components/Badge.jsx';
import { TextField } from '../components/TextField.jsx';
import { Switch } from '../components/Switch.jsx';
import { Checkbox, RadioGroup } from '../components/Checks.jsx';
import { Banner } from '../components/Banner.jsx';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { Tabs, TabList, Tab, TabPanel } from '../components/Tabs.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { Page, Panel, Fluid, Tile, Spark } from './_kit.jsx';

export function ThemePreview() {
  return (
    <Page width={900} padding={5}>
      <Stack gap={1}>
        <h1 className="tpl-title">Good morning, Amelia</h1>
        <p className="tpl-subtitle">Here is what changed since yesterday</p>
      </Stack>
      <Fluid min={180}>
        <Tile label="Revenue" value="$12,480" delta={8.1} spark={[4, 6, 5, 8, 7, 10, 9, 12]} />
        <Tile label="Orders" value="318" delta={-2.4} spark={[9, 8, 9, 7, 8, 6, 7, 6]} />
      </Fluid>
      <Banner status="info" title="New: saved views">Keep your filters and share them with the team</Banner>
      <Fluid min={260}>
        <Panel title="Profile">
          <Stack gap={3}>
            <Stack direction="row" gap={3} align="center"><Avatar alt="Amelia Brooks" size="lg" /><div><div className="tpl-text">Amelia Brooks</div><div className="tpl-meta">Design lead</div></div></Stack>
            <TextField label="Email" defaultValue="amelia@acme.com" />
            <Switch label="Weekly summary" defaultChecked />
            <Checkbox label="Share my activity" defaultChecked />
          </Stack>
        </Panel>
        <Panel title="Plan">
          <Stack gap={3}>
            <Stack direction="row" gap={2} align="center"><Badge variant="success" label="Active" /><Badge variant="info" label="Team" /><Badge variant="warning" label="Renews soon" /></Stack>
            <ProgressBar label="Seats used" value={64} showValue />
            <RadioGroup title="Billing" defaultValue="year" options={[{ value: 'month', label: 'Monthly' }, { value: 'year', label: 'Yearly' }]} />
            <Stack direction="row" gap={2}><Button variant="primary" label="Upgrade" /><Button label="Compare plans" variant="secondary" /></Stack>
          </Stack>
        </Panel>
      </Fluid>
      <Tabs defaultValue="a">
        <TabList label="Sections"><Tab value="a">Activity</Tab><Tab value="b">Members</Tab><Tab value="c">Billing</Tab></TabList>
        <TabPanel value="a"><Card padding={4}><span className="tpl-text">Three people edited the quarterly plan today</span></Card></TabPanel>
        <TabPanel value="b"><Card padding={4}><span className="tpl-text">Twelve members, two invitations pending</span></Card></TabPanel>
        <TabPanel value="c"><Card padding={4}><Spark data={[3, 5, 4, 7, 6, 9]} /></Card></TabPanel>
      </Tabs>
    </Page>
  );
}
