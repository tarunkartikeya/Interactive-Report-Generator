import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { ALL_ACCESS_CONFIGS } from '../config/accessLevels';

const AccessLevelComparison = () => {
  const configs = Object.values(ALL_ACCESS_CONFIGS);

  const permissionCategories = [
    {
      title: 'Report Management',
      permissions: [
        { key: 'reports.viewOwn', label: 'View own reports' },
        { key: 'reports.create', label: 'Create new reports' },
        { key: 'reports.editOwn', label: 'Edit own reports' },
        { key: 'reports.deleteOwn', label: 'Delete own reports' },
        { key: 'reports.export', label: 'Export reports (PDF/Excel)' },
        { key: 'reports.viewAll', label: 'View all department reports' },
        { key: 'reports.editTeam', label: 'Edit team reports' },
        { key: 'reports.approveReject', label: 'Approve/Reject reports' },
      ],
    },
    {
      title: 'Dashboard & Analytics',
      permissions: [
        { key: 'dashboard.viewPersonal', label: 'View personal dashboard' },
        { key: 'dashboard.viewDepartment', label: 'View department dashboard' },
        { key: 'dashboard.viewAnalytics', label: 'View department analytics' },
      ],
    },
    {
      title: 'Template & User Management',
      permissions: [
        { key: 'templates.view', label: 'View report templates' },
        { key: 'templates.create', label: 'Create report templates' },
        { key: 'templates.manage', label: 'Manage report templates' },
        { key: 'users.manage', label: 'Manage users within department' },
        { key: 'users.assign', label: 'Assign reports to users' },
      ],
    },
    {
      title: 'Audit & Compliance',
      permissions: [
        { key: 'audit.viewHistory', label: 'Access report history and versions' },
        { key: 'audit.viewLogs', label: 'View audit logs' },
        { key: 'audit.downloadReports', label: 'Download reports for auditing' },
        { key: 'audit.trackActivities', label: 'Track user activities' },
      ],
    },
  ];

  const getPermission = (accessLevel, key) => {
    const [category, permission] = key.split('.');
    const config = ALL_ACCESS_CONFIGS[accessLevel];
    return config?.permissions[category]?.[permission] === true;
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-lg">
      <h2 className="text-2xl font-bold text-white mb-8">Access Level Comparison</h2>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="px-6 py-4 text-left text-slate-300 font-semibold">Permission</th>
              {configs.map((config) => (
                <th key={config.level} className="px-6 py-4 text-center">
                  <div className="font-semibold text-slate-300">{config.label}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    {config.typicalRoles.join(', ')}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissionCategories.map((category) => (
              <React.Fragment key={category.title}>
                <tr className="bg-slate-800/50">
                  <td colSpan={configs.length + 1} className="px-6 py-3">
                    <h4 className="font-semibold text-blue-400 text-sm uppercase tracking-wide">
                      {category.title}
                    </h4>
                  </td>
                </tr>
                {category.permissions.map((perm) => (
                  <tr key={perm.key} className="border-b border-slate-700 hover:bg-slate-800/30">
                    <td className="px-6 py-4 text-slate-300">{perm.label}</td>
                    {configs.map((config) => (
                      <td
                        key={`${config.level}-${perm.key}`}
                        className="px-6 py-4 text-center"
                      >
                        {getPermission(config.level, perm.key) ? (
                          <CheckCircle size={20} className="inline text-green-400" />
                        ) : (
                          <XCircle size={20} className="inline text-red-400" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        {configs.map((config) => (
          <div key={config.level} className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <h3 className="font-semibold text-white mb-2">{config.label}</h3>
            <p className="text-sm text-slate-400 mb-3">{config.description}</p>
            <div className="text-xs space-y-1">
              <p className="text-slate-500">
                <strong>Roles:</strong> {config.typicalRoles.join(', ')}
              </p>
              {config.restrictions.length > 0 && (
                <div className="mt-2 pt-2 border-t border-slate-700">
                  <p className="text-red-400 font-semibold mb-1">Restrictions:</p>
                  <ul className="list-disc list-inside text-slate-400">
                    {config.restrictions.map((restriction, idx) => (
                      <li key={idx}>{restriction}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AccessLevelComparison;
