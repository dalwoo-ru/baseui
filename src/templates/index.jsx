// The template components by id. The metadata (title, category, the components used) is in registry.js.
import * as dashboards from './dashboard.jsx';
import { ThemePreview } from './theme-preview.jsx';

export const TEMPLATE_COMPONENTS = {
  'analytics-dashboard': dashboards.AnalyticsDashboard,
  'data-dashboard': dashboards.DataDashboard,
  'executive-summary-dashboard': dashboards.ExecutiveSummaryDashboard,
  'funnel-cohort-dashboard': dashboards.FunnelCohortDashboard,
  'portfolio-dashboard': dashboards.PortfolioDashboard,
  'project-status-dashboard': dashboards.ProjectStatusDashboard,
  'service-monitoring-dashboard': dashboards.ServiceMonitoringDashboard,
  'theme-preview': ThemePreview,
};
