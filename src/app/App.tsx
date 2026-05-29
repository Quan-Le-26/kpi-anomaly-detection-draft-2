import React, { useState, useMemo } from 'react';
import {
  DataTable,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  TableContainer,
  TableToolbar,
  TableToolbarContent,
  TableToolbarSearch,
  TableSelectAll,
  TableSelectRow,
  TableBatchActions,
  TableBatchAction,
  Button,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Modal,
  TextInput,
  InlineNotification,
  Tag,
  Theme,
  Checkbox,
  CheckboxGroup
} from '@carbon/react';
import { Edit, Search, Information, Close } from '@carbon/icons-react';
import '@carbon/styles/css/styles.css';

const styles = `
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
    }
    to {
      transform: translateX(0);
    }
  }
`;

interface KPI {
  id: string;
  name: string;
  description: string;
  resourceType: string;
  scope: string;
  enabled: boolean;
  isDefault: boolean;
  estimatedResourceCount?: number;
}

const initialKPIs: KPI[] = [
  {
    id: '1',
    name: 'CICS_TRANSACTION_RATE',
    description: 'Tracks transaction processing rate in CICS regions',
    resourceType: 'CICS Transaction',
    scope: 'PROD_*',
    enabled: true,
    isDefault: true,
    estimatedResourceCount: 45
  },
  {
    id: '2',
    name: 'CICS_RESPONSE_TIME',
    description: 'Monitors average response time for CICS transactions',
    resourceType: 'CICS Transaction',
    scope: 'PROD_PAYROLL_*',
    enabled: true,
    isDefault: false,
    estimatedResourceCount: 12
  },
  {
    id: '3',
    name: 'CICS_ABEND_RATE',
    description: 'Detects abnormal termination patterns in CICS',
    resourceType: 'CICS Transaction',
    scope: '*',
    enabled: true,
    isDefault: true,
    estimatedResourceCount: 450
  },
  {
    id: '4',
    name: 'DB2_CONNECTION_POOL',
    description: 'Monitors DB2 connection pool utilization',
    resourceType: 'DB2 Connection',
    scope: 'DB_PROD_*',
    enabled: false,
    isDefault: true,
    estimatedResourceCount: 25
  },
  {
    id: '5',
    name: 'DB2_QUERY_PERFORMANCE',
    description: 'Tracks SQL query execution time anomalies',
    resourceType: 'DB2 Query',
    scope: 'ANALYTICS_%',
    enabled: true,
    isDefault: false,
    estimatedResourceCount: 78
  },
  {
    id: '6',
    name: 'MQ_QUEUE_DEPTH',
    description: 'Monitors message queue depth trends',
    resourceType: 'MQ Queue',
    scope: '',
    enabled: false,
    isDefault: false
  },
  {
    id: '7',
    name: 'MQ_MESSAGE_AGE',
    description: 'Detects messages aging beyond thresholds',
    resourceType: 'MQ Queue',
    scope: 'CRITICAL_*',
    enabled: true,
    isDefault: true,
    estimatedResourceCount: 15
  },
  {
    id: '8',
    name: 'BATCH_JOB_DURATION',
    description: 'Tracks batch job execution time variations',
    resourceType: 'Batch Job',
    scope: 'NIGHTLY_%',
    enabled: false,
    isDefault: false,
    estimatedResourceCount: 32
  },
  {
    id: '9',
    name: 'STORAGE_UTILIZATION',
    description: 'Monitors storage consumption patterns',
    resourceType: 'Storage Volume',
    scope: '',
    enabled: true,
    isDefault: false
  },
  {
    id: '10',
    name: 'CPU_SPIKE_DETECTION',
    description: 'Identifies unusual CPU utilization spikes',
    resourceType: 'LPAR',
    scope: 'PROD_LPAR?',
    enabled: false,
    isDefault: true,
    estimatedResourceCount: 8
  }
];

const headers = [
  { key: 'name', header: 'KPI name' },
  { key: 'description', header: 'Description' },
  { key: 'resourceType', header: 'Resource type' },
  { key: 'scope', header: 'Resource scope' },
  { key: 'enabled', header: 'Status' }
];

export default function App() {
  const [kpis, setKpis] = useState<KPI[]>(initialKPIs);
  const [searchValue, setSearchValue] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingKpi, setEditingKpi] = useState<KPI | null>(null);
  const [scopePattern, setScopePattern] = useState('');
  const [estimatedMatches, setEstimatedMatches] = useState(0);
  const [showScopeWarning, setShowScopeWarning] = useState(false);
  const [isDisableModalOpen, setIsDisableModalOpen] = useState(false);
  const [kpisToDisable, setKpisToDisable] = useState<KPI[]>([]);
  const [isConfigPanelOpen, setIsConfigPanelOpen] = useState(false);
  const [configSearchPattern, setConfigSearchPattern] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const [configSelectedKpis, setConfigSelectedKpis] = useState<string[]>([]);
  const [showCpuWarning, setShowCpuWarning] = useState(false);

  const filteredKpis = useMemo(() => {
    if (!searchValue) return kpis;
    const searchLower = searchValue.toLowerCase();
    return kpis.filter(kpi =>
      kpi.name.toLowerCase().includes(searchLower) ||
      kpi.description.toLowerCase().includes(searchLower) ||
      kpi.resourceType.toLowerCase().includes(searchLower) ||
      kpi.scope.toLowerCase().includes(searchLower)
    );
  }, [kpis, searchValue]);

  const enabledCount = kpis.filter(kpi => kpi.enabled).length;
  const totalCount = kpis.length;

  const handleEdit = (kpi: KPI) => {
    setEditingKpi(kpi);
    setScopePattern(kpi.scope);
    setEstimatedMatches(kpi.estimatedResourceCount || 0);
    setShowScopeWarning(false);
    setIsEditModalOpen(true);
  };

  const handleScopePatternChange = (value: string) => {
    setScopePattern(value);

    // Simulate resource matching
    let matches = 0;
    if (!value || value === '*') {
      matches = 500; // All resources
      setShowScopeWarning(true);
    } else if (value.includes('*') || value.includes('%') || value.includes('?')) {
      // Pattern with wildcards
      const wildcardCount = (value.match(/[*%?]/g) || []).length;
      matches = Math.max(10, 100 - wildcardCount * 20);
      setShowScopeWarning(matches > 200);
    } else {
      // Exact match
      matches = 1;
      setShowScopeWarning(false);
    }

    setEstimatedMatches(matches);
  };

  const handleSaveEdit = () => {
    if (!editingKpi) return;

    const updatedKpis = kpis.map(kpi =>
      kpi.id === editingKpi.id
        ? { ...kpi, scope: scopePattern, estimatedResourceCount: estimatedMatches, enabled: true }
        : kpi
    );

    setKpis(updatedKpis);
    setIsEditModalOpen(false);
    setEditingKpi(null);
    setScopePattern('');
    setEstimatedMatches(0);
    setShowScopeWarning(false);
  };

  const handleDisableSelected = (selectedKpis: KPI[]) => {
    setKpisToDisable(selectedKpis);
    setIsDisableModalOpen(true);
  };

  const confirmDisableKpis = () => {
    const idsToDisable = kpisToDisable.map(k => k.id);
    const updatedKpis = kpis.map(kpi =>
      idsToDisable.includes(kpi.id) ? { ...kpi, enabled: false } : kpi
    );
    setKpis(updatedKpis);
    setKpisToDisable([]);
    setIsDisableModalOpen(false);
  };

  const availableScopes = ['CICS Transaction', 'DB2 Connection', 'DB2 Query', 'MQ Queue', 'Batch Job', 'Storage Volume', 'LPAR'];

  const filteredConfigKpis = useMemo(() => {
    let filtered = kpis;

    // Filter by scope
    if (selectedScopes.length > 0) {
      filtered = filtered.filter(kpi => selectedScopes.includes(kpi.resourceType));
    }

    // Filter by search pattern (wildcard)
    if (configSearchPattern) {
      const pattern = configSearchPattern
        .replace(/\*/g, '.*')
        .replace(/\?/g, '.')
        .replace(/%/g, '.*');
      const regex = new RegExp(pattern, 'i');
      filtered = filtered.filter(kpi =>
        regex.test(kpi.name) ||
        regex.test(kpi.description) ||
        regex.test(kpi.resourceType)
      );
    }

    return filtered;
  }, [kpis, selectedScopes, configSearchPattern]);

  const handleScopeChange = (scope: string, checked: boolean) => {
    if (checked) {
      setSelectedScopes([...selectedScopes, scope]);
    } else {
      setSelectedScopes(selectedScopes.filter(s => s !== scope));
    }
  };

  const handleConfigKpiSelection = (kpiId: string, checked: boolean) => {
    if (checked) {
      setConfigSelectedKpis([...configSelectedKpis, kpiId]);
    } else {
      setConfigSelectedKpis(configSelectedKpis.filter(id => id !== kpiId));
    }
  };

  const handleConfirmConfiguration = () => {
    // Check for CPU warning
    const enabledCount = configSelectedKpis.length;
    const hasWideScope = selectedScopes.length > 4;

    if (enabledCount > 5 || hasWideScope) {
      setShowCpuWarning(true);
    } else {
      applyConfiguration();
    }
  };

  const applyConfiguration = () => {
    const updatedKpis = kpis.map(kpi => {
      if (configSelectedKpis.includes(kpi.id)) {
        return { ...kpi, enabled: true };
      }
      return kpi;
    });
    setKpis(updatedKpis);
    setIsConfigPanelOpen(false);
    setShowCpuWarning(false);
    setConfigSelectedKpis([]);
    setSelectedScopes([]);
    setConfigSearchPattern('');
  };

  const rows = filteredKpis.map(kpi => ({
    id: kpi.id,
    name: kpi.name,
    description: kpi.description,
    resourceType: kpi.resourceType,
    scope: kpi.scope || '—',
    enabled: kpi.enabled,
    isDefault: kpi.isDefault
  }));

  return (
    <Theme theme="g100">
      <style>{styles}</style>
      <div style={{ minHeight: '100vh', backgroundColor: '#161616' }}>
        {/* Header */}
        <div style={{
          height: '48px',
          borderBottom: '1px solid #393939',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px'
        }}>
          <h1 style={{ fontSize: '14px', color: '#f4f4f4', margin: 0 }}>
            IBM Z Concert for Z
          </h1>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <Search size={20} style={{ color: '#c6c6c6' }} />
            <Information size={20} style={{ color: '#c6c6c6' }} />
          </div>
        </div>

        {/* Page Title */}
        <div style={{ padding: '32px 32px 16px' }}>
          <h2 style={{ fontSize: '20px', color: '#f4f4f4', margin: 0 }}>
            Configuration
          </h2>
        </div>

        {/* Main Tabs */}
        <div style={{ paddingLeft: '32px' }}>
          <Tabs>
            <TabList aria-label="Configuration tabs">
              <Tab>User management</Tab>
              <Tab>Role management</Tab>
              <Tab>Permissions management</Tab>
              <Tab>KPI management</Tab>
            </TabList>
            <TabPanels>
              <TabPanel>User management content</TabPanel>
              <TabPanel>Role management content</TabPanel>
              <TabPanel>Permissions management content</TabPanel>
              <TabPanel>
                {/* KPI Management Sub-tabs */}
                <div style={{ marginTop: '24px' }}>
                  <Tabs>
                    <TabList aria-label="KPI management tabs" contained>
                      <Tab>Expert advice customization</Tab>
                      <Tab>Anomaly detection</Tab>
                      <Tab>Algorithm change</Tab>
                      <Tab>Manage thresholds</Tab>
                    </TabList>
                    <TabPanels>
                      <TabPanel>Expert advice customization content</TabPanel>
                      <TabPanel>
                        {/* Anomaly Detection Content */}
                        <div style={{ padding: '32px', backgroundColor: '#262626' }}>
                          {/* Description */}
                          <div style={{ marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '16px', color: '#f4f4f4', marginBottom: '8px' }}>
                              KPI Configuration
                            </h3>
                            <p style={{ fontSize: '14px', color: '#c6c6c6', maxWidth: '800px', lineHeight: '20px' }}>
                              Configure which KPIs participate in anomaly detection and define resource scope patterns.
                              Each KPI applies to one resource type. Enable monitoring for critical KPIs and use wildcard
                              patterns (*, %, ?) to narrow which resources are analyzed.
                            </p>
                          </div>

                          {/* Enabled KPIs Metric */}
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginBottom: '24px'
                          }}>
                            <span style={{ fontSize: '14px', fontWeight: 600, color: '#f4f4f4' }}>
                              Enabled KPIs
                            </span>
                            <Information size={16} style={{ color: '#f4f4f4' }} />
                            <span style={{ fontSize: '20px', color: '#f4f4f4', marginLeft: '16px' }}>
                              {enabledCount}/{totalCount}
                            </span>
                          </div>

                          {/* Filter Buttons */}
                          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
                            <Button size="sm" kind="primary">
                              All ({totalCount})
                            </Button>
                            <Button size="sm" kind="secondary">
                              Enabled ({enabledCount})
                            </Button>
                            <Button size="sm" kind="secondary">
                              Disabled ({totalCount - enabledCount})
                            </Button>
                          </div>

                          {/* DataTable */}
                          <DataTable
                            rows={rows}
                            headers={headers}
                            radio={false}
                          >
                            {({
                              rows,
                              headers,
                              getHeaderProps,
                              getRowProps,
                              getTableProps,
                              getTableContainerProps,
                              getSelectionProps,
                              getBatchActionProps,
                              selectedRows: dataTableSelectedRows
                            }: any) => {
                              const batchActionProps = getBatchActionProps();

                              return (
                              <TableContainer {...getTableContainerProps()}>
                                <TableToolbar {...getTableProps()}>
                                  <TableBatchActions {...batchActionProps}>
                                    <TableBatchAction
                                      tabIndex={batchActionProps.shouldShowBatchActions ? 0 : -1}
                                      renderIcon={Edit}
                                      onClick={() => {
                                        const selectedKpis = filteredKpis.filter(kpi =>
                                          dataTableSelectedRows?.some((row: any) => row.id === kpi.id)
                                        );
                                        handleDisableSelected(selectedKpis);
                                      }}
                                    >
                                      Disable selected ({dataTableSelectedRows?.length || 0})
                                    </TableBatchAction>
                                  </TableBatchActions>
                                  <TableToolbarContent aria-hidden={batchActionProps.shouldShowBatchActions}>
                                    <TableToolbarSearch
                                      persistent
                                      placeholder="Search KPIs..."
                                      onChange={(e: any) => setSearchValue(e.target.value)}
                                      tabIndex={batchActionProps.shouldShowBatchActions ? -1 : 0}
                                    />
                                    <Button
                                      size="sm"
                                      kind="primary"
                                      tabIndex={batchActionProps.shouldShowBatchActions ? -1 : 0}
                                      onClick={() => setIsConfigPanelOpen(true)}
                                    >
                                      Configure KPIs
                                    </Button>
                                  </TableToolbarContent>
                                </TableToolbar>
                                <Table {...getTableProps()}>
                                  <TableHead>
                                    <TableRow>
                                      <TableSelectAll {...getSelectionProps()} />
                                      {headers.map((header: any) => {
                                        const { key, ...headerProps } = getHeaderProps({ header });
                                        return (
                                          <TableHeader key={key || header.key} {...headerProps}>
                                            {header.header}
                                          </TableHeader>
                                        );
                                      })}
                                      <TableHeader key="action">Action</TableHeader>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {rows.map((row: any) => {
                                      const { key: rowKey, ...rowProps } = getRowProps({ row });
                                      return (
                                        <TableRow key={rowKey || row.id} {...rowProps}>
                                          <TableSelectRow {...getSelectionProps({ row })} />
                                          {row.cells.map((cell: any) => {
                                            if (cell.info.header === 'name') {
                                              return (
                                                <TableCell key={cell.id}>
                                                  <span style={{ color: '#f4f4f4' }}>{cell.value}</span>
                                                </TableCell>
                                              );
                                            }
                                            if (cell.info.header === 'enabled') {
                                              const kpi = filteredKpis.find(k => k.id === row.id);
                                              return (
                                                <TableCell key={cell.id}>
                                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div
                                                      style={{
                                                        width: '8px',
                                                        height: '8px',
                                                        borderRadius: '50%',
                                                        backgroundColor: cell.value ? '#42be65' : '#6f6f6f'
                                                      }}
                                                    />
                                                    <Tag type={cell.value ? 'blue' : 'gray'} size="sm">
                                                      {cell.value ? 'Enabled' : 'Disabled'}
                                                    </Tag>
                                                    {kpi?.isDefault && cell.value && (
                                                      <span style={{ color: '#78a9ff', fontSize: '12px' }}>
                                                        Default
                                                      </span>
                                                    )}
                                                  </div>
                                                </TableCell>
                                              );
                                            }
                                            return <TableCell key={cell.id}>{cell.value}</TableCell>;
                                          })}
                                          <TableCell key={`${row.id}-action`}>
                                            <Button
                                              kind="ghost"
                                              size="sm"
                                              renderIcon={Edit}
                                              iconDescription="Edit KPI"
                                              hasIconOnly
                                              onClick={() => {
                                                const kpi = filteredKpis.find(k => k.id === row.id);
                                                if (kpi) handleEdit(kpi);
                                              }}
                                            />
                                          </TableCell>
                                        </TableRow>
                                      );
                                    })}
                                  </TableBody>
                                </Table>
                              </TableContainer>
                              );
                            }}
                          </DataTable>
                        </div>
                      </TabPanel>
                      <TabPanel>Algorithm change content</TabPanel>
                      <TabPanel>Manage thresholds content</TabPanel>
                    </TabPanels>
                  </Tabs>
                </div>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </div>

        {/* Configuration Panel */}
        {isConfigPanelOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              zIndex: 9999
            }}
            onClick={() => setIsConfigPanelOpen(false)}
          >
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                bottom: 0,
                width: '600px',
                backgroundColor: '#262626',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.5)',
                display: 'flex',
                flexDirection: 'column',
                animation: 'slideInRight 0.3s ease-out'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Panel Header */}
              <div
                style={{
                  padding: '16px',
                  borderBottom: '1px solid #393939',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <h2 style={{ fontSize: '20px', color: '#f4f4f4', margin: 0 }}>
                  Configure KPIs
                </h2>
                <Button
                  kind="ghost"
                  size="sm"
                  renderIcon={Close}
                  iconDescription="Close"
                  hasIconOnly
                  onClick={() => setIsConfigPanelOpen(false)}
                />
              </div>

              {/* Panel Content */}
              <div style={{ flex: 1, overflow: 'auto', padding: '24px' }}>
                {/* Search Section */}
                <div style={{ marginBottom: '24px' }}>
                  <TextInput
                    id="config-search"
                    labelText="Search KPIs (wildcard pattern)"
                    placeholder="e.g., CICS_*, DB2_%, *_RATE"
                    helperText="Use wildcards: * (any characters), % (any characters), ? (single character)"
                    value={configSearchPattern}
                    onChange={(e: any) => setConfigSearchPattern(e.target.value)}
                  />
                </div>

                {/* Scope Section */}
                <div style={{ marginBottom: '24px' }}>
                  <p style={{ fontSize: '14px', fontWeight: 600, color: '#f4f4f4', marginBottom: '8px' }}>
                    Resource Scope
                  </p>
                  <p style={{ fontSize: '12px', color: '#c6c6c6', marginBottom: '12px' }}>
                    Select resource types to filter KPIs
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {availableScopes.map(scope => (
                      <Checkbox
                        key={scope}
                        id={`scope-${scope}`}
                        labelText={scope}
                        checked={selectedScopes.includes(scope)}
                        onChange={(e: any) => handleScopeChange(scope, e.target.checked)}
                      />
                    ))}
                  </div>
                </div>

                {/* Results Section */}
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ fontSize: '14px', fontWeight: 600, color: '#f4f4f4', marginBottom: '8px' }}>
                    Available KPIs ({filteredConfigKpis.length})
                  </p>
                  <p style={{ fontSize: '12px', color: '#c6c6c6', marginBottom: '12px' }}>
                    Select KPIs to enable for anomaly detection
                  </p>
                </div>

                {/* KPI Table */}
                <div style={{ backgroundColor: '#161616', borderRadius: '4px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#393939' }}>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                          <input
                            type="checkbox"
                            checked={configSelectedKpis.length === filteredConfigKpis.length && filteredConfigKpis.length > 0}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setConfigSelectedKpis(filteredConfigKpis.map(k => k.id));
                              } else {
                                setConfigSelectedKpis([]);
                              }
                            }}
                            style={{ marginRight: '8px' }}
                          />
                          Select All
                        </th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                          KPI Name
                        </th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                          Resource Type
                        </th>
                        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredConfigKpis.map((kpi, index) => (
                        <tr
                          key={kpi.id}
                          style={{
                            borderBottom: '1px solid #393939',
                            backgroundColor: index % 2 === 0 ? '#262626' : '#1e1e1e'
                          }}
                        >
                          <td style={{ padding: '12px' }}>
                            <input
                              type="checkbox"
                              checked={configSelectedKpis.includes(kpi.id)}
                              onChange={(e) => handleConfigKpiSelection(kpi.id, e.target.checked)}
                            />
                          </td>
                          <td style={{ padding: '12px', fontSize: '14px', color: '#f4f4f4' }}>
                            {kpi.name}
                          </td>
                          <td style={{ padding: '12px', fontSize: '12px', color: '#c6c6c6' }}>
                            {kpi.resourceType}
                          </td>
                          <td style={{ padding: '12px' }}>
                            <Tag type={kpi.enabled ? 'blue' : 'gray'} size="sm">
                              {kpi.enabled ? 'Enabled' : 'Disabled'}
                            </Tag>
                          </td>
                        </tr>
                      ))}
                      {filteredConfigKpis.length === 0 && (
                        <tr>
                          <td colSpan={4} style={{ padding: '24px', textAlign: 'center', color: '#c6c6c6', fontSize: '14px' }}>
                            No KPIs match your criteria
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Warning */}
                {showCpuWarning && (
                  <InlineNotification
                    kind="warning"
                    title="High CPU consumption warning"
                    subtitle={`Enabling ${configSelectedKpis.length} KPI(s) across ${selectedScopes.length || 'all'} resource type(s) may cause excessive CPU consumption and impact system performance.`}
                    lowContrast
                    hideCloseButton={false}
                    onClose={() => setShowCpuWarning(false)}
                    style={{ marginTop: '16px' }}
                  />
                )}
              </div>

              {/* Panel Footer */}
              <div
                style={{
                  padding: '16px',
                  borderTop: '1px solid #393939',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '8px'
                }}
              >
                <Button
                  kind="secondary"
                  onClick={() => {
                    setIsConfigPanelOpen(false);
                    setShowCpuWarning(false);
                    setConfigSelectedKpis([]);
                    setSelectedScopes([]);
                    setConfigSearchPattern('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  kind="primary"
                  onClick={showCpuWarning ? applyConfiguration : handleConfirmConfiguration}
                  disabled={configSelectedKpis.length === 0}
                >
                  {showCpuWarning ? 'Proceed Anyway' : 'Enable Selected KPIs'}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Disable KPIs Confirmation Modal */}
        <Modal
          open={isDisableModalOpen}
          onRequestClose={() => setIsDisableModalOpen(false)}
          onRequestSubmit={confirmDisableKpis}
          modalHeading="Disable KPIs"
          primaryButtonText="Confirm"
          secondaryButtonText="Cancel"
          danger
          size="md"
        >
          <div style={{ marginBottom: '16px' }}>
            <p style={{ fontSize: '14px', color: '#f4f4f4', marginBottom: '16px' }}>
              You're disabling the following KPI(s). We will stop monitoring these KPIs:
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {kpisToDisable.map(kpi => (
                <li
                  key={kpi.id}
                  style={{
                    padding: '8px 12px',
                    backgroundColor: '#393939',
                    marginBottom: '8px',
                    borderRadius: '4px'
                  }}
                >
                  <div style={{ fontSize: '14px', color: '#f4f4f4', fontWeight: 600 }}>
                    {kpi.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#c6c6c6', marginTop: '4px' }}>
                    Resource type: {kpi.resourceType}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Modal>

        {/* Edit KPI Modal */}
        <Modal
          open={isEditModalOpen}
          onRequestClose={() => setIsEditModalOpen(false)}
          onRequestSubmit={handleSaveEdit}
          modalHeading={`Configure KPI: ${editingKpi?.name || ''}`}
          primaryButtonText="Save configuration"
          secondaryButtonText="Cancel"
          size="md"
        >
          {editingKpi && (
            <div style={{ marginBottom: '16px' }}>
              <div style={{ marginBottom: '24px' }}>
                <p style={{ fontSize: '14px', color: '#c6c6c6', marginBottom: '8px' }}>
                  <strong>Description:</strong> {editingKpi.description}
                </p>
                <p style={{ fontSize: '14px', color: '#c6c6c6' }}>
                  <strong>Resource type:</strong> {editingKpi.resourceType}
                </p>
              </div>

              <TextInput
                id="scope-pattern"
                labelText="Resource scope pattern"
                placeholder="e.g., PROD_*, TEST_%, or specific name"
                helperText="Use wildcards: * (any characters), % (any characters), ? (single character)"
                value={scopePattern}
                onChange={(e: any) => handleScopePatternChange(e.target.value)}
              />

              <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#393939', borderRadius: '4px' }}>
                <p style={{ fontSize: '14px', color: '#f4f4f4', marginBottom: '4px' }}>
                  <strong>Estimated matching resources:</strong> {estimatedMatches}
                </p>
                {!scopePattern && (
                  <p style={{ fontSize: '12px', color: '#c6c6c6', marginTop: '8px' }}>
                    No pattern defined. All resources under this type will be included.
                  </p>
                )}
              </div>

              {showScopeWarning && (
                <InlineNotification
                  kind="warning"
                  title="Large resource scope"
                  subtitle={`Enabling anomaly detection for ${estimatedMatches} resources may impact performance. Consider narrowing the scope with more specific patterns.`}
                  lowContrast
                  hideCloseButton
                  style={{ marginTop: '16px' }}
                />
              )}

              {scopePattern && estimatedMatches === 0 && (
                <InlineNotification
                  kind="info"
                  title="No matching resources"
                  subtitle="The pattern you entered does not match any existing resources. Please verify your pattern."
                  lowContrast
                  hideCloseButton
                  style={{ marginTop: '16px' }}
                />
              )}
            </div>
          )}
        </Modal>
      </div>
    </Theme>
  );
}