/**
 * Access Control Utilities
 * Functions to check user permissions based on access levels
 */

import { ALL_ACCESS_CONFIGS } from './accessLevels';

/**
 * Check if user has a specific permission
 * @param {string} accessLevel - The user's access level
 * @param {string} category - Permission category (e.g., 'reports', 'dashboard')
 * @param {string} permission - Specific permission (e.g., 'viewOwn', 'create')
 * @returns {boolean} - Whether user has the permission
 */
export const hasPermission = (accessLevel, category, permission) => {
  const config = ALL_ACCESS_CONFIGS[accessLevel];
  if (!config) return false;

  const permissions = config.permissions[category];
  if (!permissions) return false;

  return permissions[permission] === true;
};

/**
 * Check if user can perform a specific report action
 * @param {string} accessLevel - The user's access level
 * @param {string} action - Action to perform ('view', 'create', 'edit', 'delete', 'export')
 * @param {object} report - Report object with ownership info
 * @param {string} currentUserId - Current user's ID
 * @returns {boolean} - Whether user can perform the action
 */
export const canPerformReportAction = (accessLevel, action, report, currentUserId) => {
  const config = ALL_ACCESS_CONFIGS[accessLevel];
  if (!config) return false;

  const reportPerms = config.permissions.reports;

  switch (action) {
    case 'view':
      return reportPerms.viewOwn || reportPerms.viewAll;
    case 'viewOwn':
      return report?.owner === currentUserId && reportPerms.viewOwn;
    case 'viewAll':
      return reportPerms.viewAll;
    case 'create':
      return reportPerms.create;
    case 'editOwn':
      return report?.owner === currentUserId && reportPerms.editOwn;
    case 'editTeam':
      return reportPerms.editTeam;
    case 'deleteOwn':
      return report?.owner === currentUserId && reportPerms.deleteOwn;
    case 'export':
      return reportPerms.export;
    case 'approve':
      return reportPerms.approveReject;
    default:
      return false;
  }
};

/**
 * Get all available actions for a user based on their access level
 * @param {string} accessLevel - The user's access level
 * @returns {object} - Available actions
 */
export const getAvailableActions = (accessLevel) => {
  const config = ALL_ACCESS_CONFIGS[accessLevel];
  if (!config) return {};

  return config.permissions;
};

/**
 * Check if user has admin/management capabilities
 * @param {string} accessLevel - The user's access level
 * @returns {boolean} - Whether user is a manager/admin
 */
export const isManager = (accessLevel) => {
  return accessLevel === 'elevated_access';
};

/**
 * Check if user is an auditor
 * @param {string} accessLevel - The user's access level
 * @returns {boolean} - Whether user is an auditor
 */
export const isAuditor = (accessLevel) => {
  return accessLevel === 'auditor_access';
};

/**
 * Check if user has elevated privileges
 * @param {string} accessLevel - The user's access level
 * @returns {boolean} - Whether user has elevated privileges
 */
export const hasElevatedPrivileges = (accessLevel) => {
  return accessLevel === 'elevated_access';
};

/**
 * Get config for a specific access level
 * @param {string} accessLevel - The access level
 * @returns {object} - Access level configuration
 */
export const getAccessLevelConfig = (accessLevel) => {
  return ALL_ACCESS_CONFIGS[accessLevel] || null;
};

/**
 * Format access level for display
 * @param {string} accessLevel - The access level
 * @returns {string} - Formatted display label
 */
export const formatAccessLevel = (accessLevel) => {
  const config = ALL_ACCESS_CONFIGS[accessLevel];
  return config?.label || 'Unknown Access Level';
};
