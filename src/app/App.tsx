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
  CheckboxGroup,
  Pagination,
  ToastNotification,
  MultiSelect,
  ProgressIndicator,
  ProgressStep,
  OverflowMenu,
  OverflowMenuItem
} from '@carbon/react';
import { Edit, Search, Information, Close, Checkmark } from '@carbon/icons-react';
import '@carbon/styles/css/styles.css';

const styles = `
  @keyframes slideInLeft {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(0);
    }
  }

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
  appliesToSystem: string;
  scope: string;
  scopeStatus: 'optimal' | 'moderate' | 'broad' | 'undefined';
  recommendation: string;
  enabled: boolean;
  isDefault: boolean;
  estimatedResourceCount?: number;
  lastModified: Date;
}

// Shuffle array utility
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const generateKPIs = (): KPI[] => {
  const kpis: KPI[] = [];
  const subsystems = ['CICS', 'Db2', 'IMS', 'MQ', 'z/OS'];
  const scopePatterns = ['PROD_*', 'TEST_*', 'DEV_*', 'QA_*', 'CRITICAL_*', 'ANALYTICS_%', 'BATCH_%', 'NIGHTLY_%', 'PAYROLL_*', 'FINANCE_*', ''];
  const scopeStatuses: ('optimal' | 'moderate' | 'broad' | 'undefined')[] = ['optimal', 'moderate', 'undefined'];

  // Generate random dates within the last 30 days
  const generateRandomDate = () => {
    const now = new Date();
    const daysAgo = Math.floor(Math.random() * 30);
    const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    return date;
  };

  const kpiTemplates = {
    CICS: [
      { name: 'Transaction Response Time', desc: 'Average response time for CICS transactions', applies: 'CICS transactions' },
      { name: 'Region CPU Utilization', desc: 'CPU usage percentage for CICS regions', applies: 'CICS regions' },
      { name: 'Storage Utilization', desc: 'Percentage of storage space used in CICS regions', applies: 'CICS regions' },
      { name: 'Task Wait Time', desc: 'Average time tasks wait for resources', applies: 'CICS tasks' },
      { name: 'File Control Activity', desc: 'VSAM file I/O operations per second', applies: 'CICS files' },
      { name: 'Temporary Storage Usage', desc: 'Temporary storage pool utilization', applies: 'CICS regions' },
      { name: 'Transaction Abend Rate', desc: 'Percentage of transactions ending abnormally', applies: 'CICS transactions' },
      { name: 'Program Load Time', desc: 'Time to load programs into memory', applies: 'CICS programs' },
      { name: 'Terminal Response Time', desc: 'Response time for terminal operations', applies: 'CICS terminals' },
      { name: 'Short-on-Storage Events', desc: 'Frequency of storage shortage conditions', applies: 'CICS regions' }
    ],
    Db2: [
      { name: 'Buffer Pool Hit Ratio', desc: 'Percentage of buffer pool requests satisfied from memory', applies: 'Db2 subsystems' },
      { name: 'SQL Statement Duration', desc: 'Execution time for SQL statements', applies: 'Db2 subsystems' },
      { name: 'Lock Wait Time', desc: 'Average time spent waiting for locks', applies: 'Db2 subsystems' },
      { name: 'Thread Pool Utilization', desc: 'Percentage of active threads in use', applies: 'Db2 thread pools' },
      { name: 'Log Write Activity', desc: 'Volume of log data written per second', applies: 'Db2 logs' },
      { name: 'Table Space Scan Rate', desc: 'Frequency of full table space scans', applies: 'Db2 table spaces' },
      { name: 'Index Usage Efficiency', desc: 'Percentage of queries using indexes', applies: 'Db2 indexes' },
      { name: 'Deadlock Rate', desc: 'Frequency of deadlock occurrences', applies: 'Db2 subsystems' },
      { name: 'Sort Overflow Rate', desc: 'Percentage of sorts requiring work files', applies: 'Db2 subsystems' },
      { name: 'Connection Pool Wait Time', desc: 'Time waiting for available connections', applies: 'Db2 connection pools' }
    ],
    IMS: [
      { name: 'Transaction Throughput', desc: 'Number of transactions processed per second', applies: 'IMS subsystems' },
      { name: 'Program Abend Rate', desc: 'Frequency of program abnormal terminations', applies: 'IMS subsystems' },
      { name: 'Message Queue Depth', desc: 'Number of messages waiting in IMS queues', applies: 'IMS queues' },
      { name: 'Database Call Rate', desc: 'Frequency of database access calls', applies: 'IMS databases' },
      { name: 'Scheduling Delay', desc: 'Time between message arrival and processing', applies: 'IMS regions' },
      { name: 'Region Memory Utilization', desc: 'Percentage of memory in use by regions', applies: 'IMS regions' },
      { name: 'Program Switch Rate', desc: 'Frequency of program context switches', applies: 'IMS regions' },
      { name: 'Fast Path Volume', desc: 'Volume of Fast Path transaction processing', applies: 'IMS Fast Path' },
      { name: 'Conversational Transaction Rate', desc: 'Frequency of conversational transactions', applies: 'IMS transactions' },
      { name: 'Sync Point Processing Time', desc: 'Time to complete sync point operations', applies: 'IMS subsystems' }
    ],
    MQ: [
      { name: 'Message Queue Depth', desc: 'Number of messages waiting in queue', applies: 'MQ queue managers' },
      { name: 'Queue Manager CPU', desc: 'CPU utilization for MQ queue managers', applies: 'MQ queue managers' },
      { name: 'Channel Activity', desc: 'Message throughput on MQ channels', applies: 'MQ channels' },
      { name: 'Message Age', desc: 'Average time messages spend in queues', applies: 'MQ queues' },
      { name: 'Get/Put Rate', desc: 'Frequency of message get and put operations', applies: 'MQ queues' },
      { name: 'Persistent Message Volume', desc: 'Volume of persistent messages processed', applies: 'MQ queues' },
      { name: 'Channel Retry Rate', desc: 'Frequency of channel connection retries', applies: 'MQ channels' },
      { name: 'Log Utilization', desc: 'Percentage of MQ log space in use', applies: 'MQ queue managers' },
      { name: 'Shared Queue Depth', desc: 'Depth of coupling facility shared queues', applies: 'MQ shared queues' },
      { name: 'Dead Letter Queue Depth', desc: 'Number of undeliverable messages', applies: 'MQ dead letter queues' }
    ],
    'z/OS': [
      { name: 'Job Execution Time', desc: 'Total execution time for batch jobs', applies: 'zOS jobs' },
      { name: 'Job Failure Rate', desc: 'Percentage of jobs that fail execution', applies: 'zOS jobs' },
      { name: 'JES2 Spool Usage', desc: 'Percentage of JES2 spool space in use', applies: 'JES2 spool' },
      { name: 'SMF Record Volume', desc: 'Volume of SMF records written per minute', applies: 'SMF subsystem' },
      { name: 'LPAR CPU Busy', desc: 'Percentage of LPAR CPU time in use', applies: 'LPARs' },
      { name: 'Page Fault Rate', desc: 'Frequency of page faults per second', applies: 'zOS systems' },
      { name: 'Common Storage Usage', desc: 'Percentage of common storage area in use', applies: 'zOS systems' },
      { name: 'DASD I/O Rate', desc: 'Disk I/O operations per second', applies: 'DASD volumes' },
      { name: 'Tape Mount Wait Time', desc: 'Time waiting for tape mount operations', applies: 'tape subsystems' },
      { name: 'System Dump Frequency', desc: 'Rate of system dumps occurring', applies: 'zOS systems' }
    ]
  };

  let id = 1;

  // Generate multiple variations for each subsystem
  const shuffledSubsystems = shuffleArray([...subsystems]);

  shuffledSubsystems.forEach(subsystem => {
    const templates = kpiTemplates[subsystem as keyof typeof kpiTemplates];
    const shuffledTemplates = shuffleArray([...templates]);

    // Create 4 variations of each template (different scopes/environments)
    for (let variation = 0; variation < 4; variation++) {
      shuffledTemplates.forEach(template => {
        const scopePattern = scopePatterns[Math.floor(Math.random() * scopePatterns.length)];
        const scopeStatus = scopePattern === '' ? 'undefined' : scopeStatuses[Math.floor(Math.random() * scopeStatuses.length)];
        const enabled = Math.random() > 0.4; // 60% chance of being enabled
        const estimatedCount = scopePattern === '' ? 0 : Math.floor(Math.random() * 150) + 5;

        const environments = ['Production', 'Test', 'Development', 'QA', 'Staging', 'DR'];
        const suffix = variation > 0 ? ` (${environments[variation % environments.length]})` : '';

        kpis.push({
          id: String(id++),
          name: template.name + suffix,
          description: template.desc,
          resourceType: subsystem,
          appliesToSystem: template.applies,
          scope: scopePattern,
          scopeStatus: scopeStatus,
          recommendation: '—',
          enabled: enabled,
          isDefault: variation === 0 && Math.random() > 0.7, // 30% of first variation KPIs are default
          estimatedResourceCount: estimatedCount,
          lastModified: generateRandomDate()
        });
      });
    }
  });

  // Shuffle the KPIs for randomized display
  return shuffleArray(kpis);
};

const initialKPIs: KPI[] = generateKPIs();

const headers = [
  { key: 'name', header: 'KPI Name' },
  { key: 'description', header: 'Description' },
  { key: 'resourceType', header: 'Subsystem' },
  { key: 'appliesToSystem', header: 'Applies To' },
  { key: 'enabled', header: 'Anomaly Detection' },
  { key: 'scopeStatus', header: 'Scope Status' }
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
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [viewingKpi, setViewingKpi] = useState<KPI | null>(null);
  const [isEditScopePanelOpen, setIsEditScopePanelOpen] = useState(false);
  const [editScopeKpi, setEditScopeKpi] = useState<KPI | null>(null);
  const [editScopeMode, setEditScopeMode] = useState<'simple' | 'advanced'>('simple');
  const [selectedResourceTypes, setSelectedResourceTypes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);
  const [notificationKpiName, setNotificationKpiName] = useState('');
  const [selectedKpisForScope, setSelectedKpisForScope] = useState<string[]>([]);
  const [scopeEditStep, setScopeEditStep] = useState(0); // 0 = Step 1, 1 = Step 2 (Review)
  const [kpiFilter, setKpiFilter] = useState<'all' | 'enabled' | 'disabled'>('enabled');
  const [isSingleDisableModalOpen, setIsSingleDisableModalOpen] = useState(false);
  const [kpiToDisable, setKpiToDisable] = useState<KPI | null>(null);
  const [filterSubsystems, setFilterSubsystems] = useState<string[]>([]);
  const [filterAppliesTos, setFilterAppliesTos] = useState<string[]>([]);
  const [filterScopeStatuses, setFilterScopeStatuses] = useState<string[]>([]);

  const filteredKpis = useMemo(() => {
    let filtered = kpis;

    // Filter by status (enabled/disabled)
    if (kpiFilter === 'enabled') {
      filtered = filtered.filter(kpi => kpi.enabled);
    } else if (kpiFilter === 'disabled') {
      filtered = filtered.filter(kpi => !kpi.enabled);
    }

    // Filter by subsystems
    if (filterSubsystems.length > 0) {
      filtered = filtered.filter(kpi => filterSubsystems.includes(kpi.resourceType));
    }

    // Filter by applies to
    if (filterAppliesTos.length > 0) {
      filtered = filtered.filter(kpi => filterAppliesTos.includes(kpi.appliesToSystem));
    }

    // Filter by scope status
    if (filterScopeStatuses.length > 0) {
      filtered = filtered.filter(kpi => filterScopeStatuses.includes(kpi.scopeStatus));
    }

    // Filter by search
    if (searchValue) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter(kpi =>
        kpi.name.toLowerCase().includes(searchLower) ||
        kpi.description.toLowerCase().includes(searchLower) ||
        kpi.resourceType.toLowerCase().includes(searchLower) ||
        kpi.scope.toLowerCase().includes(searchLower)
      );
    }

    // Randomize the order for dashboard variety
    return shuffleArray([...filtered]);
  }, [kpis, searchValue, kpiFilter, filterSubsystems, filterAppliesTos, filterScopeStatuses]);

  const paginatedKpis = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredKpis.slice(startIndex, endIndex);
  }, [filteredKpis, currentPage, pageSize]);

  const enabledCount = kpis.filter(kpi => kpi.enabled).length;
  const totalCount = kpis.length;

  const handleEdit = (kpi: KPI) => {
    setEditingKpi(kpi);
    setScopePattern(kpi.scope);
    setEstimatedMatches(kpi.estimatedResourceCount || 0);
    setShowScopeWarning(false);
    setIsEditModalOpen(true);
  };

  const handleEditScope = (kpi: KPI) => {
    setEditScopeKpi(kpi);
    setSelectedResourceTypes([kpi.resourceType]);
    setSelectedCategories([]);
    setSelectedKpisForScope([]);
    setScopeEditStep(0);
    setIsEditScopePanelOpen(true);
  };

  const handleApplyScopeChanges = () => {
    if (editScopeKpi) {
      // Update the KPI with new scope settings and enable selected KPIs
      const now = new Date();
      const updatedKpis = kpis.map(kpi => {
        if (kpi.id === editScopeKpi.id) {
          return { ...kpi, lastModified: now };
        }
        // Enable KPIs that were selected in the scope panel
        if (selectedKpisForScope.includes(kpi.id)) {
          return { ...kpi, enabled: true, lastModified: now };
        }
        return kpi;
      });
      setKpis(updatedKpis);

      // Show success notification
      setNotificationKpiName(editScopeKpi.name);
      setShowSuccessNotification(true);

      // Auto-dismiss after 4 seconds
      setTimeout(() => {
        setShowSuccessNotification(false);
      }, 4000);
    }

    // Close the panel and reset
    setIsEditScopePanelOpen(false);
    setSelectedKpisForScope([]);
    setScopeEditStep(0);
  };

  const handleToggleScopeKpi = (kpiId: string) => {
    if (selectedKpisForScope.includes(kpiId)) {
      setSelectedKpisForScope(selectedKpisForScope.filter(id => id !== kpiId));
    } else {
      setSelectedKpisForScope([...selectedKpisForScope, kpiId]);
    }
  };

  const handleSelectAllScopeKpis = (selectAll: boolean) => {
    if (selectAll) {
      setSelectedKpisForScope(filteredScopeKpis.map(kpi => kpi.id));
    } else {
      setSelectedKpisForScope([]);
    }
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

    // Determine scope status based on estimated matches
    let newScopeStatus: 'optimal' | 'moderate' | 'broad' | 'undefined' = 'undefined';
    if (scopePattern === '' || scopePattern === '*') {
      newScopeStatus = 'broad';
    } else if (estimatedMatches > 200) {
      newScopeStatus = 'broad';
    } else if (estimatedMatches > 50) {
      newScopeStatus = 'moderate';
    } else if (estimatedMatches > 0) {
      newScopeStatus = 'optimal';
    }

    // Generate recommendation based on scope status
    let newRecommendation = '';
    if (newScopeStatus === 'broad') {
      newRecommendation = 'Scope is very broad and may impact performance. Consider narrowing to critical resources.';
    } else if (newScopeStatus === 'moderate') {
      newRecommendation = 'Scope includes multiple resources. Monitor performance and adjust if needed.';
    } else if (newScopeStatus === 'optimal') {
      newRecommendation = 'Well-scoped configuration. Continue monitoring with current settings.';
    } else {
      newRecommendation = 'Define a scope pattern to limit monitoring to specific resources.';
    }

    const updatedKpi = {
      ...editingKpi,
      scope: scopePattern,
      estimatedResourceCount: estimatedMatches,
      scopeStatus: newScopeStatus,
      recommendation: newRecommendation,
      enabled: true,
      lastModified: new Date()
    };

    const updatedKpis = kpis.map(kpi =>
      kpi.id === editingKpi.id ? updatedKpi : kpi
    );

    setKpis(updatedKpis);

    // Update viewing KPI if it's the one being edited
    if (viewingKpi && viewingKpi.id === editingKpi.id) {
      setViewingKpi(updatedKpi);
    }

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

    // Update viewing KPI if it's one being disabled
    if (viewingKpi && idsToDisable.includes(viewingKpi.id)) {
      setViewingKpi({ ...viewingKpi, enabled: false });
    }

    setKpisToDisable([]);
    setIsDisableModalOpen(false);
  };

  const availableScopes = ['CICS', 'Db2', 'IMS', 'MQ', 'z/OS'];

  // Get unique applies to values from all KPIs
  const uniqueAppliesTos = useMemo(() => {
    const appliesToSet = new Set(kpis.map(kpi => kpi.appliesToSystem));
    return Array.from(appliesToSet).sort();
  }, [kpis]);

  const scopeStatusOptions = [
    { id: 'optimal', label: 'Scoped' },
    { id: 'moderate', label: 'As required' },
    { id: 'broad', label: 'As required' },
    { id: 'undefined', label: 'No scope defined' }
  ];

  const categoryOptions: Record<string, string[]> = {
    CICS: ['CICS transactions', 'CICS terminals', 'CICS regions', 'CICS tasks', 'CICS files', 'CICS programs'],
    Db2: ['Db2 subsystems', 'Db2 thread pools', 'Db2 logs', 'Db2 table spaces', 'Db2 indexes', 'Db2 connection pools'],
    IMS: ['IMS subsystems', 'IMS queues', 'IMS databases', 'IMS regions', 'IMS Fast Path', 'IMS transactions'],
    MQ: ['MQ queue managers', 'MQ queues', 'MQ channels', 'MQ shared queues', 'MQ dead letter queues'],
    'z/OS': ['zOS jobs', 'JES2 spool', 'SMF subsystem', 'LPARs', 'zOS systems', 'DASD volumes', 'tape subsystems']
  };

  const availableCategories = useMemo(() => {
    if (selectedResourceTypes.length === 0) return [];
    const categories = selectedResourceTypes.flatMap(type => categoryOptions[type] || []);
    return Array.from(new Set(categories));
  }, [selectedResourceTypes]);

  const filteredScopeKpis = useMemo(() => {
    let filtered = kpis;

    // Filter by resource types
    if (selectedResourceTypes.length > 0) {
      filtered = filtered.filter(kpi => selectedResourceTypes.includes(kpi.resourceType));
    }

    // Filter by categories
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(kpi => selectedCategories.includes(kpi.appliesToSystem));
    }

    // Randomize for variety
    return shuffleArray(filtered);
  }, [kpis, selectedResourceTypes, selectedCategories]);

  const handleResourceTypeChange = (selectedItems: any) => {
    const types = selectedItems.selectedItems.map((item: any) => item.id);
    setSelectedResourceTypes(types);
    // Reset categories when resource types change
    setSelectedCategories([]);
  };

  const handleCategoryChange = (selectedItems: any) => {
    const categories = selectedItems.selectedItems.map((item: any) => item.id);
    setSelectedCategories(categories);
  };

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

  const handleToggleKpiEnabled = (kpi: KPI) => {
    // If enabling, do it directly
    if (!kpi.enabled) {
      const now = new Date();
      const updatedKpis = kpis.map(k =>
        k.id === kpi.id ? { ...k, enabled: true, lastModified: now } : k
      );
      setKpis(updatedKpis);

      // Update viewingKpi if it's the one being toggled
      if (viewingKpi && viewingKpi.id === kpi.id) {
        setViewingKpi({ ...viewingKpi, enabled: true, lastModified: now });
      }
    } else {
      // If disabling, show confirmation modal
      setKpiToDisable(kpi);
      setIsSingleDisableModalOpen(true);
    }
  };

  const confirmDisableSingleKpi = () => {
    if (kpiToDisable) {
      const now = new Date();
      const updatedKpis = kpis.map(kpi =>
        kpi.id === kpiToDisable.id ? { ...kpi, enabled: false, lastModified: now } : kpi
      );
      setKpis(updatedKpis);

      // Update viewingKpi if it's the one being disabled
      if (viewingKpi && viewingKpi.id === kpiToDisable.id) {
        setViewingKpi({ ...viewingKpi, enabled: false, lastModified: now });
      }
    }

    setIsSingleDisableModalOpen(false);
    setKpiToDisable(null);
  };

  const rows = paginatedKpis.map(kpi => ({
    id: kpi.id,
    name: kpi.name,
    description: kpi.description,
    resourceType: kpi.resourceType,
    appliesToSystem: kpi.appliesToSystem,
    scope: kpi.scope || '—',
    scopeStatus: kpi.scopeStatus,
    enabled: kpi.enabled,
    isDefault: kpi.isDefault
  }));

  return (
    <Theme theme="g100">
      <style>{styles}</style>

      {/* Success Notification */}
      {showSuccessNotification && (
        <div
          style={{
            position: 'fixed',
            top: '16px',
            right: '16px',
            zIndex: 10000,
            animation: 'slideInRight 0.3s ease-out'
          }}
        >
          <ToastNotification
            kind="success"
            title="Scope Updated"
            subtitle={`Resource scope for "${notificationKpiName}" has been updated successfully`}
            timeout={4000}
            onClose={() => setShowSuccessNotification(false)}
            lowContrast
          />
        </div>
      )}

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
                              Each KPI applies to one subsystem (CICS, Db2, IMS, MQ, z/OS). Enable monitoring for critical KPIs and use wildcard
                              patterns (*, %, ?) to narrow which resources are analyzed.
                            </p>
                          </div>

                          {/* Row 1: Dashboard Cards */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                            {/* Component 1: KPI Statistics Dashboard */}
                            <div style={{
                              padding: '12px 16px',
                              backgroundColor: '#262626',
                              borderRadius: '4px',
                              border: '1px solid #393939',
                              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
                            }}>
                              <h4 style={{ fontSize: '12px', color: '#c6c6c6', marginBottom: '12px', fontWeight: 600 }}>
                                KPI Statistics
                              </h4>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                {/* Pie Chart */}
                                <svg width="80" height="80" viewBox="0 0 80 80" style={{ flexShrink: 0 }}>
                                  {(() => {
                                    const scopedCount = kpis.filter(kpi => kpi.scopeStatus === 'optimal').length;
                                    const noScopeCount = kpis.filter(kpi => kpi.scopeStatus === 'undefined').length;
                                    const disabledCount = totalCount - enabledCount;
                                    
                                    const enabledPercent = (enabledCount / totalCount) * 100;
                                    const disabledPercent = (disabledCount / totalCount) * 100;
                                    const scopedPercent = (scopedCount / totalCount) * 100;
                                    const noScopePercent = (noScopeCount / totalCount) * 100;
                                    
                                    let currentAngle = 0;
                                    const radius = 35;
                                    const centerX = 40;
                                    const centerY = 40;
                                    
                                    const createArc = (percentage: number, color: string) => {
                                      const angle = (percentage / 100) * 360;
                                      const startAngle = currentAngle;
                                      const endAngle = currentAngle + angle;
                                      currentAngle = endAngle;
                                      
                                      const startRad = (startAngle - 90) * (Math.PI / 180);
                                      const endRad = (endAngle - 90) * (Math.PI / 180);
                                      
                                      const x1 = centerX + radius * Math.cos(startRad);
                                      const y1 = centerY + radius * Math.sin(startRad);
                                      const x2 = centerX + radius * Math.cos(endRad);
                                      const y2 = centerY + radius * Math.sin(endRad);
                                      
                                      const largeArc = angle > 180 ? 1 : 0;
                                      
                                      return (
                                        <path
                                          key={startAngle}
                                          d={`M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`}
                                          fill={color}
                                        />
                                      );
                                    };
                                    
                                    return (
                                      <>
                                        {enabledPercent > 0 && createArc(enabledPercent, '#42be65')}
                                        {disabledPercent > 0 && createArc(disabledPercent, '#6f6f6f')}
                                      </>
                                    );
                                  })()}
                                </svg>
                                
                                {/* Legend */}
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#42be65' }}></div>
                                      <span style={{ fontSize: '11px', color: '#c6c6c6' }}>Enabled</span>
                                    </div>
                                    <span style={{ fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>{enabledCount}</span>
                                  </div>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#6f6f6f' }}></div>
                                      <span style={{ fontSize: '11px', color: '#c6c6c6' }}>Disabled</span>
                                    </div>
                                    <span style={{ fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>{totalCount - enabledCount}</span>
                                  </div>
                                  <div style={{ borderTop: '1px solid #393939', paddingTop: '8px', marginTop: '4px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <span style={{ fontSize: '11px', color: '#8d8d8d' }}>Total KPIs</span>
                                      <span style={{ fontSize: '14px', color: '#f4f4f4', fontWeight: 600 }}>{totalCount}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Component 2: System Recommendations */}
                            <div style={{
                              padding: '12px 16px',
                              backgroundColor: '#262626',
                              borderRadius: '4px',
                              border: '1px solid #393939',
                              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
                              display: 'flex',
                              flexDirection: 'column'
                            }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                <h4 style={{ fontSize: '12px', color: '#c6c6c6', margin: 0, fontWeight: 600 }}>
                                  System Recommendations
                                </h4>
                                <OverflowMenu size="sm" flipped>
                                  <OverflowMenuItem itemText="Review Recommendations" />
                                  <OverflowMenuItem itemText="Apply All" />
                                </OverflowMenu>
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                                  {/* Total Recommendations */}
                                  <div>
                                    <p style={{ fontSize: '11px', color: '#8d8d8d', marginBottom: '2px', textTransform: 'uppercase' }}>
                                      Total Recommendations
                                    </p>
                                    <p style={{ fontSize: '20px', color: '#f4f4f4', margin: 0, fontWeight: 600 }}>
                                      {Math.floor(totalCount * 0.15)}
                                    </p>
                                  </div>
                                  {/* Should Enable */}
                                  <div>
                                    <p style={{ fontSize: '11px', color: '#8d8d8d', marginBottom: '2px', textTransform: 'uppercase' }}>
                                      Should Enable
                                    </p>
                                    <p style={{ fontSize: '20px', color: '#42be65', margin: 0, fontWeight: 600 }}>
                                      {Math.floor(totalCount * 0.08)}
                                    </p>
                                  </div>
                                  {/* Should Disable */}
                                  <div>
                                    <p style={{ fontSize: '11px', color: '#8d8d8d', marginBottom: '2px', textTransform: 'uppercase' }}>
                                      Should Disable
                                    </p>
                                    <p style={{ fontSize: '20px', color: '#ff8389', margin: 0, fontWeight: 600 }}>
                                      {Math.floor(totalCount * 0.04)}
                                    </p>
                                  </div>
                                  {/* Review Required */}
                                  <div>
                                    <p style={{ fontSize: '11px', color: '#8d8d8d', marginBottom: '2px', textTransform: 'uppercase' }}>
                                      Review Required
                                    </p>
                                    <p style={{ fontSize: '20px', color: '#78a9ff', margin: 0, fontWeight: 600 }}>
                                      {Math.floor(totalCount * 0.03)}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Row 2: Component 3 - Data Table Section */}
                          <div style={{
                            padding: '16px',
                            backgroundColor: '#262626',
                            borderRadius: '4px',
                            border: '1px solid #393939',
                            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
                          }}>
                            {/* Filter Buttons */}
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                            <Button
                              size="sm"
                              kind={kpiFilter === 'enabled' ? 'primary' : 'secondary'}
                              onClick={() => {
                                setKpiFilter('enabled');
                                setCurrentPage(1);
                              }}
                            >
                              Enabled ({enabledCount})
                            </Button>
                            <Button
                              size="sm"
                              kind={kpiFilter === 'disabled' ? 'primary' : 'secondary'}
                              onClick={() => {
                                setKpiFilter('disabled');
                                setCurrentPage(1);
                              }}
                            >
                              Disabled ({totalCount - enabledCount})
                            </Button>
                            <Button
                              size="sm"
                              kind={kpiFilter === 'all' ? 'primary' : 'secondary'}
                              onClick={() => {
                                setKpiFilter('all');
                                setCurrentPage(1);
                              }}
                            >
                              All ({totalCount})
                            </Button>
                          </div>

                          {/* Filters */}
                          <div style={{ marginBottom: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '16px', alignItems: 'end' }}>
                            <MultiSelect
                              id="filter-subsystem"
                              titleText="Filter by Subsystem"
                              label="All subsystems"
                              items={availableScopes.map(scope => ({ id: scope, label: scope }))}
                              itemToString={(item: any) => (item ? item.label : '')}
                              onChange={(e: any) => {
                                setFilterSubsystems(e.selectedItems.map((item: any) => item.id));
                                setCurrentPage(1);
                              }}
                              selectedItems={filterSubsystems.map(type => ({ id: type, label: type }))}
                              selectionFeedback="top-after-reopen"
                              size="sm"
                            />
                            <MultiSelect
                              id="filter-applies-to"
                              titleText="Filter by Applies To"
                              label="All resource types"
                              items={uniqueAppliesTos.map(applies => ({ id: applies, label: applies }))}
                              itemToString={(item: any) => (item ? item.label : '')}
                              onChange={(e: any) => {
                                setFilterAppliesTos(e.selectedItems.map((item: any) => item.id));
                                setCurrentPage(1);
                              }}
                              selectedItems={filterAppliesTos.map(applies => ({ id: applies, label: applies }))}
                              selectionFeedback="top-after-reopen"
                              size="sm"
                            />
                            <MultiSelect
                              id="filter-scope-status"
                              titleText="Filter by Scope Status"
                              label="All scope statuses"
                              items={scopeStatusOptions}
                              itemToString={(item: any) => (item ? item.label : '')}
                              onChange={(e: any) => {
                                setFilterScopeStatuses(e.selectedItems.map((item: any) => item.id));
                                setCurrentPage(1);
                              }}
                              selectedItems={filterScopeStatuses.map(status => scopeStatusOptions.find(opt => opt.id === status)!)}
                              selectionFeedback="top-after-reopen"
                              size="sm"
                            />
                            <Button
                              kind="ghost"
                              size="sm"
                              onClick={() => {
                                setFilterSubsystems([]);
                                setFilterAppliesTos([]);
                                setFilterScopeStatuses([]);
                                setCurrentPage(1);
                              }}
                              disabled={filterSubsystems.length === 0 && filterAppliesTos.length === 0 && filterScopeStatuses.length === 0}
                            >
                              Clear filters
                            </Button>
                          </div>

                          {/* DataTable Container with Detail Panel */}
                          <div style={{ display: 'flex', gap: '0', position: 'relative' }}>
                            {/* Table Wrapper */}
                            <div style={{
                              flex: viewingKpi ? '0 0 calc(100% - 400px)' : '1',
                              transition: 'flex 0.3s ease, background-color 0.3s ease',
                              overflow: 'hidden',
                              minWidth: 0,
                              borderRight: viewingKpi ? '1px solid #393939' : 'none',
                              backgroundColor: viewingKpi ? '#1a1a1a' : 'transparent',
                              padding: viewingKpi ? '0 8px 0 0' : '0'
                            }}>
                              {/* DataTable */}
                              <div style={{ overflowX: 'auto', width: '100%' }}>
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
                                <TableToolbar>
                                  <TableBatchActions {...batchActionProps}>
                                    <TableBatchAction
                                      tabIndex={batchActionProps.shouldShowBatchActions ? 0 : -1}
                                      renderIcon={Edit}
                                      onClick={() => {
                                        const selectedKpis = paginatedKpis.filter(kpi =>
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
                                      onChange={(e: any) => {
                                        setSearchValue(e.target.value);
                                        setCurrentPage(1);
                                      }}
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
                                <Table {...getTableProps()} style={{ minWidth: '1200px' }}>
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
                                      const isSelected = viewingKpi?.id === row.id;
                                      return (
                                        <TableRow
                                          key={rowKey || row.id}
                                          {...rowProps}
                                          style={{
                                            cursor: 'pointer',
                                            backgroundColor: isSelected ? '#393939' : undefined,
                                            borderLeft: isSelected ? '3px solid rgba(255, 255, 255, 0.3)' : '3px solid transparent'
                                          }}
                                          onClick={(e) => {
                                            // Don't trigger row click if clicking on checkbox or buttons
                                            if (
                                              (e.target as HTMLElement).closest('input[type="checkbox"]') ||
                                              (e.target as HTMLElement).closest('button')
                                            ) {
                                              return;
                                            }
                                            const kpi = paginatedKpis.find(k => k.id === row.id);
                                            if (kpi) setViewingKpi(kpi);
                                          }}
                                        >
                                          <TableSelectRow {...getSelectionProps({ row })} />
                                          {row.cells.map((cell: any) => {
                                            if (cell.info.header === 'name') {
                                              const kpi = paginatedKpis.find(k => k.id === row.id);
                                              return (
                                                <TableCell key={cell.id}>
                                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <span style={{ color: '#f4f4f4' }}>{cell.value}</span>
                                                    {kpi?.isDefault && (
                                                      <Tag type="blue" size="sm">
                                                        Default
                                                      </Tag>
                                                    )}
                                                  </div>
                                                </TableCell>
                                              );
                                            }
                                            if (cell.info.header === 'resourceType') {
                                              return (
                                                <TableCell key={cell.id}>
                                                  <span style={{ color: '#f4f4f4' }}>{cell.value}</span>
                                                </TableCell>
                                              );
                                            }
                                            if (cell.info.header === 'appliesToSystem') {
                                              return (
                                                <TableCell key={cell.id}>
                                                  <span style={{ color: '#f4f4f4' }}>{cell.value}</span>
                                                </TableCell>
                                              );
                                            }
                                            if (cell.info.header === 'enabled') {
                                              return (
                                                <TableCell key={cell.id}>
                                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Checkmark
                                                      size={16}
                                                      style={{ color: cell.value ? '#42be65' : '#6f6f6f' }}
                                                    />
                                                    <span style={{ color: cell.value ? '#42be65' : '#c6c6c6' }}>
                                                      {cell.value ? 'Enabled' : 'Disabled'}
                                                    </span>
                                                  </div>
                                                </TableCell>
                                              );
                                            }
                                            if (cell.info.header === 'scopeStatus') {
                                              const statusConfig = {
                                                optimal: { label: 'scoped', tagType: 'purple' },
                                                moderate: { label: 'As required', tagType: 'blue' },
                                                broad: { label: 'As required', tagType: 'blue' },
                                                undefined: { label: 'No scope defined', tagType: 'gray' }
                                              }[cell.value] || { label: 'No scope defined', tagType: 'gray' };

                                              return (
                                                <TableCell key={cell.id}>
                                                  <Tag type={statusConfig.tagType as any} size="sm">
                                                    {statusConfig.label}
                                                  </Tag>
                                                </TableCell>
                                              );
                                            }
                                            if (cell.info.header === 'recommendation') {
                                              return (
                                                <TableCell key={cell.id}>
                                                  <span style={{ color: '#c6c6c6' }}>{cell.value}</span>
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
                                              iconDescription="Edit scope"
                                              hasIconOnly
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                const kpi = paginatedKpis.find(k => k.id === row.id);
                                                if (kpi) handleEditScope(kpi);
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

                          {/* Pagination */}
                          <Pagination
                            page={currentPage}
                            totalItems={filteredKpis.length}
                            pageSize={pageSize}
                            pageSizes={[10, 20, 30, 50]}
                            onChange={({ page, pageSize: newPageSize }) => {
                              setCurrentPage(page);
                              setPageSize(newPageSize);
                            }}
                          />
                              </div>
                            </div>

                            {/* Detail Panel */}
                            {viewingKpi && (
                              <div
                                style={{
                                  width: '400px',
                                  backgroundColor: '#262626',
                                  borderLeft: '1px solid rgba(255, 255, 255, 0.2)',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  animation: 'slideInRight 0.3s ease-out',
                                  overflow: 'auto',
                                  boxShadow: '-4px 0 12px rgba(0, 0, 0, 0.3)'
                                }}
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
                                  <h3 style={{ fontSize: '16px', color: '#f4f4f4', margin: 0 }}>
                                    KPI Details
                                  </h3>
                                  <Button
                                    kind="ghost"
                                    size="sm"
                                    renderIcon={Close}
                                    iconDescription="Close"
                                    hasIconOnly
                                    onClick={() => setViewingKpi(null)}
                                  />
                                </div>

                                {/* Panel Content */}
                                <div style={{ flex: 1, padding: '24px', overflow: 'auto' }}>
                                  {/* KPI Name and Status */}
                                  <div style={{ marginBottom: '24px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                      <h4 style={{ fontSize: '18px', color: '#f4f4f4', margin: 0 }}>
                                        {viewingKpi.name}
                                      </h4>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <Checkmark
                                        size={16}
                                        style={{ color: viewingKpi.enabled ? '#42be65' : '#6f6f6f' }}
                                      />
                                      <span style={{ color: viewingKpi.enabled ? '#42be65' : '#c6c6c6', fontSize: '14px' }}>
                                        {viewingKpi.enabled ? 'Enabled' : 'Disabled'}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Resource Hierarchy */}
                                  <div style={{ marginBottom: '24px' }}>
                                    <p style={{ fontSize: '12px', color: '#8d8d8d', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                      Resource Hierarchy
                                    </p>
                                    
                                    <div style={{
                                      padding: '12px',
                                      backgroundColor: '#1e1e1e',
                                      borderRadius: '4px',
                                      border: '1px solid #393939'
                                    }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                        {/* Subsystem */}
                                        <div style={{
                                          padding: '6px 10px',
                                          backgroundColor: '#262626',
                                          borderRadius: '4px',
                                          border: '1px solid #393939'
                                        }}>
                                          <p style={{ fontSize: '10px', color: '#8d8d8d', margin: 0, marginBottom: '2px', textTransform: 'uppercase' }}>
                                            Subsystem
                                          </p>
                                          <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0 }}>
                                            {viewingKpi.resourceType}
                                          </p>
                                        </div>

                                        {/* Arrow */}
                                        <div style={{ color: '#6f6f6f', fontSize: '16px' }}>→</div>

                                        {/* Category (Applies To) */}
                                        <div style={{
                                          padding: '6px 10px',
                                          backgroundColor: '#262626',
                                          borderRadius: '4px',
                                          border: '1px solid #393939'
                                        }}>
                                          <p style={{ fontSize: '10px', color: '#8d8d8d', margin: 0, marginBottom: '2px', textTransform: 'uppercase' }}>
                                            Applies To
                                          </p>
                                          <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0 }}>
                                            {viewingKpi.appliesToSystem}
                                          </p>
                                        </div>

                                        {/* Arrow */}
                                        <div style={{ color: '#6f6f6f', fontSize: '16px' }}>→</div>

                                        {/* KPI */}
                                        <div style={{
                                          padding: '6px 10px',
                                          backgroundColor: '#262626',
                                          borderRadius: '4px',
                                          border: '1px solid #393939',
                                          flex: 1,
                                          minWidth: '100px'
                                        }}>
                                          <p style={{ fontSize: '10px', color: '#8d8d8d', margin: 0, marginBottom: '2px', textTransform: 'uppercase' }}>
                                            KPI Metric
                                          </p>
                                          <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0 }}>
                                            {viewingKpi.name}
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Scope Status */}
                                  <div style={{ marginBottom: '24px' }}>
                                    <p style={{ fontSize: '12px', color: '#8d8d8d', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                      Scope Status
                                    </p>
                                    {(() => {
                                      const statusConfig = {
                                        optimal: { label: 'scoped', tagType: 'purple' },
                                        moderate: { label: 'As required', tagType: 'blue' },
                                        broad: { label: 'As required', tagType: 'blue' },
                                        undefined: { label: 'No scope defined', tagType: 'gray' }
                                      }[viewingKpi.scopeStatus] || { label: 'No scope defined', tagType: 'gray' };

                                      return (
                                        <Tag type={statusConfig.tagType as any} size="sm">
                                          {statusConfig.label}
                                        </Tag>
                                      );
                                    })()}
                                  </div>

                                  {/* Scope Detail */}
                                  <div style={{ marginBottom: '24px' }}>
                                    <p style={{ fontSize: '12px', color: '#8d8d8d', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                      Scope Detail
                                    </p>
                                    <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0, fontFamily: 'IBM Plex Mono, monospace', backgroundColor: '#393939', padding: '8px 12px', borderRadius: '4px' }}>
                                      {viewingKpi.scope || 'No scope defined'}
                                    </p>
                                    {viewingKpi.estimatedResourceCount !== undefined && viewingKpi.estimatedResourceCount > 0 && (
                                      <p style={{ fontSize: '12px', color: '#8d8d8d', marginTop: '8px', margin: 0 }}>
                                        Estimated resources: {viewingKpi.estimatedResourceCount}
                                      </p>
                                    )}
                                  </div>

                                  {/* Default Status */}
                                  {viewingKpi.isDefault && (
                                    <div style={{ marginBottom: '24px' }}>
                                      <Tag type="blue" size="sm">
                                        Default KPI
                                      </Tag>
                                    </div>
                                  )}

                                  {/* Last Modified */}
                                  <div style={{ marginBottom: '24px' }}>
                                    <p style={{ fontSize: '12px', color: '#8d8d8d', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                      Last Modified
                                    </p>
                                    <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0 }}>
                                      {viewingKpi.lastModified.toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric'
                                      })} at {viewingKpi.lastModified.toLocaleTimeString('en-US', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: true
                                      })}
                                    </p>
                                  </div>
                                </div>

                                {/* Panel Footer */}
                                <div
                                  style={{
                                    padding: '16px',
                                    borderTop: '1px solid #393939',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '8px'
                                  }}
                                >
                                  <Button
                                    kind={viewingKpi.enabled ? 'danger' : 'primary'}
                                    onClick={() => handleToggleKpiEnabled(viewingKpi)}
                                  >
                                    {viewingKpi.enabled ? 'Disable' : 'Enable'}
                                  </Button>
                                  <Button
                                    kind="secondary"
                                    onClick={() => {
                                      handleEditScope(viewingKpi);
                                      setViewingKpi(null);
                                    }}
                                  >
                                    Edit Scope
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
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
                left: 0,
                top: 0,
                bottom: 0,
                width: '600px',
                backgroundColor: '#262626',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.5)',
                display: 'flex',
                flexDirection: 'column',
                animation: 'slideInLeft 0.3s ease-out'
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
                    Subsystem Filter
                  </p>
                  <p style={{ fontSize: '12px', color: '#c6c6c6', marginBottom: '12px' }}>
                    Select subsystems to filter KPIs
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
                          Subsystem
                        </th>
        <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                          Anomaly Detection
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
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span>{kpi.name}</span>
                              {kpi.isDefault && (
                                <Tag type="blue" size="sm">
                                  Default
                                </Tag>
                              )}
                            </div>
                          </td>
                          <td style={{ padding: '12px', fontSize: '14px', color: '#f4f4f4' }}>
                            {kpi.resourceType}
                          </td>
                          <td style={{ padding: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Checkmark
                                size={16}
                                style={{ color: kpi.enabled ? '#42be65' : '#6f6f6f' }}
                              />
                              <span style={{ color: kpi.enabled ? '#42be65' : '#c6c6c6', fontSize: '14px' }}>
                                {kpi.enabled ? 'Enabled' : 'Disabled'}
                              </span>
                            </div>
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
                    subtitle={`Enabling ${configSelectedKpis.length} KPI(s) across ${selectedScopes.length || 'all'} subsystem(s) may cause excessive CPU consumption and impact system performance.`}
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

        {/* Single KPI Disable Confirmation Modal */}
        <Modal
          open={isSingleDisableModalOpen}
          onRequestClose={() => {
            setIsSingleDisableModalOpen(false);
            setKpiToDisable(null);
          }}
          onRequestSubmit={confirmDisableSingleKpi}
          modalHeading="Disable KPI"
          primaryButtonText="Confirm Disable"
          secondaryButtonText="Cancel"
          danger
          size="md"
        >
          {kpiToDisable && (
            <div style={{ marginBottom: '16px' }}>
              <InlineNotification
                kind="warning"
                title="Warning"
                subtitle="Disabling this KPI will stop anomaly detection monitoring for the specified resources."
                lowContrast
                hideCloseButton
                style={{ marginBottom: '24px' }}
              />

              <p style={{ fontSize: '14px', color: '#f4f4f4', marginBottom: '16px', fontWeight: 600 }}>
                KPI Details:
              </p>

              <div style={{ padding: '16px', backgroundColor: '#393939', borderRadius: '4px', marginBottom: '16px' }}>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <p style={{ fontSize: '16px', color: '#f4f4f4', margin: 0, fontWeight: 600 }}>
                      {kpiToDisable.name}
                    </p>
                    {kpiToDisable.isDefault && (
                      <Tag type="blue" size="sm">
                        Default
                      </Tag>
                    )}
                  </div>
                  <p style={{ fontSize: '14px', color: '#c6c6c6', margin: 0 }}>
                    {kpiToDisable.description}
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
                  <div>
                    <p style={{ fontSize: '12px', color: '#8d8d8d', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Subsystem
                    </p>
                    <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0 }}>
                      {kpiToDisable.resourceType}
                    </p>
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', color: '#8d8d8d', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Applies To
                    </p>
                    <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0 }}>
                      {kpiToDisable.appliesToSystem}
                    </p>
                  </div>
                </div>

                {kpiToDisable.scope && (
                  <div style={{ marginTop: '12px' }}>
                    <p style={{ fontSize: '12px', color: '#8d8d8d', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Scope
                    </p>
                    <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0, fontFamily: 'IBM Plex Mono, monospace' }}>
                      {kpiToDisable.scope}
                    </p>
                  </div>
                )}

                {kpiToDisable.estimatedResourceCount !== undefined && kpiToDisable.estimatedResourceCount > 0 && (
                  <div style={{ marginTop: '12px' }}>
                    <p style={{ fontSize: '12px', color: '#8d8d8d', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Affected Resources
                    </p>
                    <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0 }}>
                      Approximately {kpiToDisable.estimatedResourceCount} resources
                    </p>
                  </div>
                )}
              </div>

              <p style={{ fontSize: '14px', color: '#c6c6c6', margin: 0 }}>
                Are you sure you want to disable this KPI?
              </p>
            </div>
          )}
        </Modal>

        {/* Batch Disable KPIs Confirmation Modal */}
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
            <InlineNotification
              kind="warning"
              title="Warning"
              subtitle="Disabling these KPIs will stop anomaly detection monitoring for the specified resources."
              lowContrast
              hideCloseButton
              style={{ marginBottom: '16px' }}
            />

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
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '14px', color: '#f4f4f4', fontWeight: 600 }}>
                      {kpi.name}
                    </span>
                    {kpi.isDefault && (
                      <Tag type="blue" size="sm">
                        Default
                      </Tag>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#c6c6c6', marginTop: '4px' }}>
                    Subsystem: {kpi.resourceType}
                  </div>
                  <div style={{ fontSize: '12px', color: '#8d8d8d', marginTop: '2px' }}>
                    Applies to: {kpi.appliesToSystem}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Modal>

        {/* Edit Scope Panel */}
        {isEditScopePanelOpen && editScopeKpi && (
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
            onClick={() => setIsEditScopePanelOpen(false)}
          >
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                bottom: 0,
                width: '50%',
                minWidth: '800px',
                backgroundColor: '#262626',
                boxShadow: '-4px 0 8px rgba(0, 0, 0, 0.5)',
                display: 'flex',
                flexDirection: 'column',
                animation: 'slideInRight 0.3s ease-out'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Panel Header */}
              <div
                style={{
                  padding: '16px 24px',
                  borderBottom: '1px solid #393939',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <h2 style={{ fontSize: '20px', color: '#f4f4f4', margin: 0 }}>
                  Edit Scope
                </h2>
                <Button
                  kind="ghost"
                  size="sm"
                  renderIcon={Close}
                  iconDescription="Close"
                  hasIconOnly
                  onClick={() => setIsEditScopePanelOpen(false)}
                />
              </div>

              {/* KPI Information with Relationship Hierarchy */}
              <div style={{ padding: '24px', borderBottom: '1px solid #393939' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <h3 style={{ fontSize: '16px', color: '#f4f4f4', margin: 0 }}>
                    {editScopeKpi.name}
                  </h3>
                  {editScopeKpi.isDefault && (
                    <Tag type="blue" size="sm">
                      Default
                    </Tag>
                  )}
                </div>
                <p style={{ fontSize: '14px', color: '#c6c6c6' }}>
                  {editScopeKpi.description}
                </p>
              </div>

              {/* Progress Indicator */}
              <div style={{ padding: '24px', borderBottom: '1px solid #393939' }}>
                <ProgressIndicator currentIndex={scopeEditStep} spaceEqually>
                  <ProgressStep
                    label="Configure Scope"
                    description="Select resources and KPIs"
                  />
                  <ProgressStep
                    label="Review & Confirm"
                    description="Review your selections"
                  />
                </ProgressIndicator>
              </div>

              {/* Panel Content */}
              <div style={{ flex: 1, overflow: 'auto' }}>
                {scopeEditStep === 0 ? (
                  /* Step 1: Configure Scope */
                  <>
                    {/* Tabs */}
                    <Tabs selectedIndex={editScopeMode === 'simple' ? 0 : 1} onChange={(e) => setEditScopeMode(e.selectedIndex === 0 ? 'simple' : 'advanced')}>
                      <TabList aria-label="Edit scope tabs" contained style={{ marginLeft: '24px', marginRight: '24px', marginTop: '16px' }}>
                        <Tab>Simple mode</Tab>
                        <Tab>Advanced mode</Tab>
                      </TabList>
                      <TabPanels>
                    {/* Simple Mode */}
                    <TabPanel>
                      <div style={{ padding: '24px' }}>
                        {/* Info message for Simple Mode */}
                        <InlineNotification
                          kind="info"
                          title="Simple mode"
                          subtitle={`Configuring scope for ${editScopeKpi?.name}. Resource type is pre-selected based on this KPI. Switch to Advanced mode to configure across multiple subsystems.`}
                          lowContrast
                          hideCloseButton
                          style={{ marginBottom: '24px' }}
                        />

                        {/* Resource Types */}
                        <div style={{ marginBottom: '24px' }}>
                          <MultiSelect
                            id="resource-types-select"
                            titleText="Resource Types"
                            label="Select resource types"
                            items={availableScopes.map(scope => ({ id: scope, label: scope }))}
                            itemToString={(item: any) => (item ? item.label : '')}
                            onChange={handleResourceTypeChange}
                            selectedItems={selectedResourceTypes.map(type => ({ id: type, label: type }))}
                            selectionFeedback="top-after-reopen"
                            disabled={true}
                          />
                          {selectedResourceTypes.length > 2 && (
                            <InlineNotification
                              kind="warning"
                              title="High CPU consumption risk"
                              subtitle="Selecting more than 2 resource types may cause excessive CPU consumption and impact system performance."
                              lowContrast
                              hideCloseButton
                              style={{ marginTop: '16px' }}
                            />
                          )}
                        </div>

                        {/* Categories */}
                        {availableCategories.length > 0 && (
                          <div style={{ marginBottom: '24px' }}>
                            <MultiSelect
                              id="categories-select"
                              titleText="Narrow by Category"
                              label="Select categories"
                              items={availableCategories.map(category => ({ id: category, label: category }))}
                              itemToString={(item: any) => (item ? item.label : '')}
                              onChange={handleCategoryChange}
                              selectedItems={selectedCategories.map(cat => ({ id: cat, label: cat }))}
                              selectionFeedback="top-after-reopen"
                            />
                          </div>
                        )}

                        {/* Match Indicator */}
                        <div style={{ marginBottom: '16px', padding: '12px 16px', backgroundColor: '#393939', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0 }}>
                            <strong>{filteredScopeKpis.length}</strong> KPI{filteredScopeKpis.length !== 1 ? 's' : ''} match your selection
                          </p>
                          <p style={{ fontSize: '14px', color: '#78a9ff', margin: 0 }}>
                            <strong>{selectedKpisForScope.length}</strong> selected
                          </p>
                        </div>

                        {/* Results Table */}
                        <div style={{ marginTop: '24px' }}>
                          <p style={{ fontSize: '14px', fontWeight: 600, color: '#f4f4f4', marginBottom: '12px' }}>
                            Matching KPIs
                          </p>
                          <div style={{ backgroundColor: '#161616', borderRadius: '4px', overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                              <thead>
                                <tr style={{ backgroundColor: '#393939' }}>
                                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600, width: '40px' }}>
                                    <input
                                      type="checkbox"
                                      checked={selectedKpisForScope.length === filteredScopeKpis.length && filteredScopeKpis.length > 0}
                                      onChange={(e) => handleSelectAllScopeKpis(e.target.checked)}
                                      style={{ cursor: 'pointer' }}
                                    />
                                  </th>
                                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                    KPI Name
                                  </th>
                                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                    Subsystem
                                  </th>
                                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                    Applies To
                                  </th>
                                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                    Status
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredScopeKpis.slice(0, 10).map((kpi, index) => (
                                  <tr
                                    key={kpi.id}
                                    style={{
                                      borderBottom: '1px solid #393939',
                                      backgroundColor: index % 2 === 0 ? '#262626' : '#1e1e1e',
                                      cursor: 'pointer'
                                    }}
                                    onClick={() => handleToggleScopeKpi(kpi.id)}
                                  >
                                    <td style={{ padding: '12px' }}>
                                      <input
                                        type="checkbox"
                                        checked={selectedKpisForScope.includes(kpi.id)}
                                        onChange={() => handleToggleScopeKpi(kpi.id)}
                                        style={{ cursor: 'pointer' }}
                                        onClick={(e) => e.stopPropagation()}
                                      />
                                    </td>
                                    <td style={{ padding: '12px', fontSize: '14px', color: '#f4f4f4' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {kpi.name}
                                        {kpi.isDefault && (
                                          <Tag type="blue" size="sm">
                                            Default
                                          </Tag>
                                        )}
                                      </div>
                                    </td>
                                    <td style={{ padding: '12px', fontSize: '14px', color: '#c6c6c6' }}>
                                      {kpi.resourceType}
                                    </td>
                                    <td style={{ padding: '12px', fontSize: '14px', color: '#c6c6c6' }}>
                                      {kpi.appliesToSystem}
                                    </td>
                                    <td style={{ padding: '12px' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Checkmark
                                          size={16}
                                          style={{ color: kpi.enabled ? '#42be65' : '#6f6f6f' }}
                                        />
                                        <span style={{ color: kpi.enabled ? '#42be65' : '#c6c6c6', fontSize: '14px' }}>
                                          {kpi.enabled ? 'Enabled' : 'Disabled'}
                                        </span>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                                {filteredScopeKpis.length === 0 && (
                                  <tr>
                                    <td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: '#c6c6c6', fontSize: '14px' }}>
                                      No KPIs match your selection
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </TabPanel>

                    {/* Advanced Mode */}
                    <TabPanel>
                      <div style={{ padding: '24px' }}>
                        {/* Info message for Advanced Mode */}
                        <InlineNotification
                          kind="info"
                          title="Advanced mode"
                          subtitle="Configure scope across multiple subsystems and categories. You can select KPIs from any subsystem to enable together."
                          lowContrast
                          hideCloseButton
                          style={{ marginBottom: '24px' }}
                        />

                        {/* Resource Types - Enabled in Advanced Mode */}
                        <div style={{ marginBottom: '24px' }}>
                          <MultiSelect
                            id="resource-types-select-advanced"
                            titleText="Resource Types"
                            label="Select resource types"
                            items={availableScopes.map(scope => ({ id: scope, label: scope }))}
                            itemToString={(item: any) => (item ? item.label : '')}
                            onChange={handleResourceTypeChange}
                            selectedItems={selectedResourceTypes.map(type => ({ id: type, label: type }))}
                            selectionFeedback="top-after-reopen"
                          />
                          {selectedResourceTypes.length > 2 && (
                            <InlineNotification
                              kind="warning"
                              title="High CPU consumption risk"
                              subtitle="Selecting more than 2 resource types may cause excessive CPU consumption and impact system performance."
                              lowContrast
                              hideCloseButton
                              style={{ marginTop: '16px' }}
                            />
                          )}
                        </div>

                        {/* Categories */}
                        {availableCategories.length > 0 && (
                          <div style={{ marginBottom: '24px' }}>
                            <MultiSelect
                              id="categories-select-advanced"
                              titleText="Narrow by Category"
                              label="Select categories"
                              items={availableCategories.map(category => ({ id: category, label: category }))}
                              itemToString={(item: any) => (item ? item.label : '')}
                              onChange={handleCategoryChange}
                              selectedItems={selectedCategories.map(cat => ({ id: cat, label: cat }))}
                              selectionFeedback="top-after-reopen"
                            />
                          </div>
                        )}

                        {/* Match Indicator */}
                        <div style={{ marginBottom: '16px', padding: '12px 16px', backgroundColor: '#393939', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0 }}>
                            <strong>{filteredScopeKpis.length}</strong> KPI{filteredScopeKpis.length !== 1 ? 's' : ''} match your selection
                          </p>
                          <p style={{ fontSize: '14px', color: '#78a9ff', margin: 0 }}>
                            <strong>{selectedKpisForScope.length}</strong> selected
                          </p>
                        </div>

                        {/* Results Table */}
                        <div style={{ marginTop: '24px' }}>
                          <p style={{ fontSize: '14px', fontWeight: 600, color: '#f4f4f4', marginBottom: '12px' }}>
                            Matching KPIs
                          </p>
                          <div style={{ backgroundColor: '#161616', borderRadius: '4px', overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                              <thead>
                                <tr style={{ backgroundColor: '#393939' }}>
                                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600, width: '40px' }}>
                                    <input
                                      type="checkbox"
                                      checked={selectedKpisForScope.length === filteredScopeKpis.length && filteredScopeKpis.length > 0}
                                      onChange={(e) => handleSelectAllScopeKpis(e.target.checked)}
                                      style={{ cursor: 'pointer' }}
                                    />
                                  </th>
                                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                    KPI Name
                                  </th>
                                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                    Subsystem
                                  </th>
                                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                    Applies To
                                  </th>
                                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                    Status
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredScopeKpis.slice(0, 10).map((kpi, index) => (
                                  <tr
                                    key={kpi.id}
                                    style={{
                                      borderBottom: '1px solid #393939',
                                      backgroundColor: index % 2 === 0 ? '#262626' : '#1e1e1e',
                                      cursor: 'pointer'
                                    }}
                                    onClick={() => handleToggleScopeKpi(kpi.id)}
                                  >
                                    <td style={{ padding: '12px' }}>
                                      <input
                                        type="checkbox"
                                        checked={selectedKpisForScope.includes(kpi.id)}
                                        onChange={() => handleToggleScopeKpi(kpi.id)}
                                        style={{ cursor: 'pointer' }}
                                        onClick={(e) => e.stopPropagation()}
                                      />
                                    </td>
                                    <td style={{ padding: '12px', fontSize: '14px', color: '#f4f4f4' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {kpi.name}
                                        {kpi.isDefault && (
                                          <Tag type="blue" size="sm">
                                            Default
                                          </Tag>
                                        )}
                                      </div>
                                    </td>
                                    <td style={{ padding: '12px', fontSize: '14px', color: '#c6c6c6' }}>
                                      {kpi.resourceType}
                                    </td>
                                    <td style={{ padding: '12px', fontSize: '14px', color: '#c6c6c6' }}>
                                      {kpi.appliesToSystem}
                                    </td>
                                    <td style={{ padding: '12px' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Checkmark
                                          size={16}
                                          style={{ color: kpi.enabled ? '#42be65' : '#6f6f6f' }}
                                        />
                                        <span style={{ color: kpi.enabled ? '#42be65' : '#c6c6c6', fontSize: '14px' }}>
                                          {kpi.enabled ? 'Enabled' : 'Disabled'}
                                        </span>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                                {filteredScopeKpis.length === 0 && (
                                  <tr>
                                    <td colSpan={5} style={{ padding: '24px', textAlign: 'center', color: '#c6c6c6', fontSize: '14px' }}>
                                      No KPIs match your selection
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </TabPanel>
                  </TabPanels>
                </Tabs>
                  </>
                ) : (
                  /* Step 2: Review & Confirm */
                  <div style={{ padding: '24px' }}>
                    <h3 style={{ fontSize: '18px', color: '#f4f4f4', marginBottom: '24px' }}>
                      Review Your Selections
                    </h3>

                    {/* Selected Resource Types */}
                    <div style={{ marginBottom: '24px' }}>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: '#f4f4f4', marginBottom: '12px' }}>
                        Resource Types ({selectedResourceTypes.length})
                      </p>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {selectedResourceTypes.map(type => (
                          <Tag key={type} type="blue" size="md">
                            {type}
                          </Tag>
                        ))}
                        {selectedResourceTypes.length === 0 && (
                          <p style={{ fontSize: '14px', color: '#8d8d8d', fontStyle: 'italic' }}>
                            No resource types selected
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Selected Categories */}
                    {selectedCategories.length > 0 && (
                      <div style={{ marginBottom: '24px' }}>
                        <p style={{ fontSize: '14px', fontWeight: 600, color: '#f4f4f4', marginBottom: '12px' }}>
                          Categories ({selectedCategories.length})
                        </p>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {selectedCategories.map(category => (
                            <Tag key={category} type="purple" size="md">
                              {category}
                            </Tag>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Selected KPIs */}
                    <div style={{ marginBottom: '24px' }}>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: '#f4f4f4', marginBottom: '12px' }}>
                        Selected KPIs ({selectedKpisForScope.length})
                      </p>
                      <div style={{ backgroundColor: '#161616', borderRadius: '4px', overflow: 'hidden' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ backgroundColor: '#393939' }}>
                              <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                KPI Name
                              </th>
                              <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                Subsystem
                              </th>
                              <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                Applies To
                              </th>
                              <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#f4f4f4', fontWeight: 600 }}>
                                Current Status
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {kpis.filter(kpi => selectedKpisForScope.includes(kpi.id)).map((kpi, index) => (
                              <tr
                                key={kpi.id}
                                style={{
                                  borderBottom: '1px solid #393939',
                                  backgroundColor: index % 2 === 0 ? '#262626' : '#1e1e1e'
                                }}
                              >
                                <td style={{ padding: '12px', fontSize: '14px', color: '#f4f4f4' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {kpi.name}
                                    {kpi.isDefault && (
                                      <Tag type="blue" size="sm">
                                        Default
                                      </Tag>
                                    )}
                                  </div>
                                </td>
                                <td style={{ padding: '12px', fontSize: '14px', color: '#c6c6c6' }}>
                                  {kpi.resourceType}
                                </td>
                                <td style={{ padding: '12px', fontSize: '14px', color: '#c6c6c6' }}>
                                  {kpi.appliesToSystem}
                                </td>
                                <td style={{ padding: '12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Checkmark
                                      size={16}
                                      style={{ color: kpi.enabled ? '#42be65' : '#6f6f6f' }}
                                    />
                                    <span style={{ color: kpi.enabled ? '#42be65' : '#c6c6c6', fontSize: '14px' }}>
                                      {kpi.enabled ? 'Enabled' : 'Disabled'}
                                    </span>
                                  </div>
                                </td>
                              </tr>
                            ))}
                            {selectedKpisForScope.length === 0 && (
                              <tr>
                                <td colSpan={4} style={{ padding: '24px', textAlign: 'center', color: '#c6c6c6', fontSize: '14px' }}>
                                  No KPIs selected
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Summary Card */}
                    <div style={{ padding: '16px', backgroundColor: '#393939', borderRadius: '4px', marginTop: '24px' }}>
                      <p style={{ fontSize: '14px', color: '#f4f4f4', margin: 0 }}>
                        You are about to enable <strong>{selectedKpisForScope.length}</strong> KPI{selectedKpisForScope.length !== 1 ? 's' : ''} across <strong>{selectedResourceTypes.length}</strong> resource type{selectedResourceTypes.length !== 1 ? 's' : ''}.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Panel Footer */}
              <div
                style={{
                  padding: '16px 24px',
                  borderTop: '1px solid #393939',
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '8px'
                }}
              >
                <div>
                  {scopeEditStep === 1 && (
                    <Button
                      kind="secondary"
                      onClick={() => setScopeEditStep(0)}
                    >
                      Back
                    </Button>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button
                    kind="secondary"
                    onClick={() => {
                      setIsEditScopePanelOpen(false);
                      setScopeEditStep(0);
                    }}
                  >
                    Cancel
                  </Button>
                  {scopeEditStep === 0 ? (
                    <Button
                      kind="primary"
                      onClick={() => setScopeEditStep(1)}
                      disabled={selectedKpisForScope.length === 0}
                    >
                      Next Step ({selectedKpisForScope.length} selected)
                    </Button>
                  ) : (
                    <Button
                      kind="primary"
                      onClick={handleApplyScopeChanges}
                    >
                      Confirm & Save
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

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
                <p style={{ fontSize: '14px', color: '#c6c6c6', marginBottom: '8px' }}>
                  <strong>Subsystem:</strong> {editingKpi.resourceType}
                </p>
                <p style={{ fontSize: '14px', color: '#c6c6c6' }}>
                  <strong>Applies to:</strong> {editingKpi.appliesToSystem}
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