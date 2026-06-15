import React from 'react';
import { useAuth } from '../context/AuthContext';
import { hasPermission, canPerformReportAction, isAuditor } from '../utils/accessControl';

/**
 * PermissionGuard - Conditionally renders children if user has permission
 * @param {string} category - Permission category (e.g., 'reports', 'dashboard')
 * @param {string} permission - Specific permission (e.g., 'create', 'viewAll')
 * @param {React.ReactNode} children - Content to show if permitted
 * @param {React.ReactNode} fallback - Content to show if not permitted (optional)
 */
export const PermissionGuard = ({ category, permission, children, fallback = null }) => {
  const { profile } = useAuth();
  const userAccessLevel = profile?.accessLevel || 'standard_access';

  if (hasPermission(userAccessLevel, category, permission)) {
    return <>{children}</>;
  }

  return fallback;
};

/**
 * AuditorBlock - Prevents rendering for auditors
 * @param {React.ReactNode} children - Content to hide from auditors
 * @param {React.ReactNode} fallback - Content to show for auditors (optional)
 */
export const AuditorBlock = ({ children, fallback = null }) => {
  const { profile } = useAuth();
  const userAccessLevel = profile?.accessLevel || 'standard_access';

  if (isAuditor(userAccessLevel)) {
    return fallback;
  }

  return <>{children}</>;
};

/**
 * ReportActionGuard - Conditionally renders based on report action permissions
 * @param {string} action - Report action (view, create, edit, delete, export, approve)
 * @param {object} report - Report object
 * @param {React.ReactNode} children - Content to show if action is permitted
 * @param {React.ReactNode} fallback - Content to show if action is not permitted
 */
export const ReportActionGuard = ({ action, report, children, fallback = null }) => {
  const { profile, user } = useAuth();
  const userAccessLevel = profile?.accessLevel || 'standard_access';

  if (canPerformReportAction(userAccessLevel, action, report, user)) {
    return <>{children}</>;
  }

  return fallback;
};

/**
 * AccessLevelBadge - Displays the user's access level
 */
export const AccessLevelBadge = () => {
  const { profile } = useAuth();
  const accessLevel = profile?.accessLevel || 'standard_access';

  const getLevelColor = (level) => {
    switch (level) {
      case 'elevated_access':
        return 'bg-yellow-900 text-yellow-300 border-yellow-700';
      case 'auditor_access':
        return 'bg-purple-900 text-purple-300 border-purple-700';
      default:
        return 'bg-blue-900 text-blue-300 border-blue-700';
    }
  };

  const getLevelLabel = (level) => {
    const labels = {
      standard_access: 'Standard Access',
      elevated_access: 'Elevated Access',
      auditor_access: 'Auditor Access',
    };
    return labels[level] || 'Unknown';
  };

  return (
    <span
      className={`inline-block px-3 py-1 text-xs font-semibold rounded-full border ${getLevelColor(
        accessLevel
      )}`}
    >
      {getLevelLabel(accessLevel)}
    </span>
  );
};

/**
 * RestrictedFeature - Display a locked feature message for unauthorized access
 */
export const RestrictedFeature = ({ feature, reason = 'You do not have permission to access this feature.' }) => {
  return (
    <div className="flex items-center justify-center p-8 rounded-lg border border-yellow-700 bg-yellow-900/20">
      <div className="text-center">
        <p className="text-yellow-300 font-semibold mb-2">🔒 {feature} - Access Restricted</p>
        <p className="text-yellow-200 text-sm">{reason}</p>
      </div>
    </div>
  );
};

export default PermissionGuard;
