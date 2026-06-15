/**
 * Access Levels Configuration
 * Defines permissions and restrictions for each access level
 */

export const ACCESS_LEVELS = {
  STANDARD: 'standard_access',
  ELEVATED: 'elevated_access',
  AUDITOR: 'auditor_access',
};

export const ACCESS_LEVEL_LABELS = {
  standard_access: 'Standard Access',
  elevated_access: 'Elevated Access',
  auditor_access: 'Auditor Access',
};

/**
 * Standard Access - For regular users who create and view reports
 */
export const STANDARD_ACCESS_CONFIG = {
  level: ACCESS_LEVELS.STANDARD,
  label: 'Standard Access',
  description: 'For regular users who create and view reports',
  permissions: {
    reports: {
      viewOwn: true,
      create: true,
      editOwn: true,
      deleteOwn: true,
      export: true,
      viewAll: false,
      editTeam: false,
      approveReject: false,
    },
    dashboard: {
      viewPersonal: true,
      viewDepartment: false,
      viewAnalytics: false,
    },
    templates: {
      view: true,
      create: false,
      manage: false,
    },
    users: {
      manage: false,
      assign: false,
    },
    audit: {
      viewLogs: false,
      viewHistory: false,
      downloadReports: false,
      trackActivities: false,
    },
  },
  typicalRoles: ['User', 'Report Creator', 'Employee'],
  restrictions: [],
};

/**
 * Elevated Access - For supervisors, managers, and administrators
 */
export const ELEVATED_ACCESS_CONFIG = {
  level: ACCESS_LEVELS.ELEVATED,
  label: 'Elevated Access',
  description: 'For supervisors, managers, and administrators who manage reports across teams',
  permissions: {
    reports: {
      viewOwn: true,
      create: true,
      editOwn: true,
      deleteOwn: true,
      export: true,
      viewAll: true,
      editTeam: true,
      approveReject: true,
    },
    dashboard: {
      viewPersonal: true,
      viewDepartment: true,
      viewAnalytics: true,
    },
    templates: {
      view: true,
      create: true,
      manage: true,
    },
    users: {
      manage: true,
      assign: true,
    },
    audit: {
      viewLogs: false,
      viewHistory: false,
      downloadReports: false,
      trackActivities: false,
    },
  },
  typicalRoles: ['Analyst', 'Team Lead', 'Manager', 'Admin', 'Super Admin'],
  restrictions: [],
};

/**
 * Auditor Access - For compliance and audit personnel
 */
export const AUDITOR_ACCESS_CONFIG = {
  level: ACCESS_LEVELS.AUDITOR,
  label: 'Auditor Access',
  description: 'For compliance and audit personnel who need visibility but should not modify data',
  permissions: {
    reports: {
      viewOwn: true,
      create: false,
      editOwn: false,
      deleteOwn: false,
      export: true,
      viewAll: true,
      editTeam: false,
      approveReject: false,
    },
    dashboard: {
      viewPersonal: false,
      viewDepartment: true,
      viewAnalytics: true,
    },
    templates: {
      view: true,
      create: false,
      manage: false,
    },
    users: {
      manage: false,
      assign: false,
    },
    audit: {
      viewLogs: true,
      viewHistory: true,
      downloadReports: true,
      trackActivities: true,
    },
  },
  typicalRoles: ['Auditor', 'Internal Auditor', 'Compliance Officer'],
  restrictions: [
    'Cannot create reports',
    'Cannot edit reports',
    'Cannot delete reports',
    'Cannot approve reports',
  ],
};

export const ALL_ACCESS_CONFIGS = {
  [ACCESS_LEVELS.STANDARD]: STANDARD_ACCESS_CONFIG,
  [ACCESS_LEVELS.ELEVATED]: ELEVATED_ACCESS_CONFIG,
  [ACCESS_LEVELS.AUDITOR]: AUDITOR_ACCESS_CONFIG,
};

export const ROLE_ACCESS_MAP = {
  USER: ACCESS_LEVELS.STANDARD,
  TEAMLEAD: ACCESS_LEVELS.ELEVATED,
  MANAGER: ACCESS_LEVELS.ELEVATED,
  ADMIN: ACCESS_LEVELS.ELEVATED,
  AUDITOR: ACCESS_LEVELS.AUDITOR,
};

export const ACCESS_LEVEL_OPTIONS = [
  {
    value: ACCESS_LEVELS.STANDARD,
    label: 'Standard Access',
    description: 'For regular users who create and view reports',
  },
  {
    value: ACCESS_LEVELS.ELEVATED,
    label: 'Elevated Access',
    description: 'For supervisors, managers, and administrators',
  },
  {
    value: ACCESS_LEVELS.AUDITOR,
    label: 'Auditor Access',
    description: 'For compliance and audit personnel',
  },
];
