import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { ACCESS_LEVEL_OPTIONS, ALL_ACCESS_CONFIGS } from '../config/accessLevels';
import { parseApiError, userAPI } from '../services/api';

const API_ACCESS_LEVEL_MAP = {
  standard_access: 'STANDARD',
  elevated_access: 'ELEVATED',
  auditor_access: 'AUDITOR',
};

const initialFormData = {
  fullName: '',
  email: '',
  username: '',
  securityKey: '',
  role: 'USER',
  department: 'REPORTING',
  accessLevel: 'standard_access',
};

const departments = [
  { value: 'REPORTING', label: 'Reporting' },
  { value: 'FINANCE', label: 'Finance' },
  { value: 'HR', label: 'HR' },
  { value: 'OPERATIONS', label: 'Operations' },
  { value: 'IT', label: 'IT' },
];

const roles = [
  { value: 'USER', label: 'User' },
  { value: 'MANAGER', label: 'Manager' },
  { value: 'ADMIN', label: 'Admin' },
];

const ControlProfile = ({ onBack }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialFormData);
  const [showSecurityKey, setShowSecurityKey] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const currentAccessConfig = ALL_ACCESS_CONFIGS[formData.accessLevel];

  const goBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    navigate('/dashboard');
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.trim().length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }

    if (!formData.securityKey.trim()) {
      newErrors.securityKey = 'Security key is required';
    } else if (formData.securityKey.length < 4) {
      newErrors.securityKey = 'Security key must be at least 4 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (errors[name] || errors.submit) {
      setErrors((current) => ({ ...current, [name]: '', submit: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    setSubmitted(false);

    try {
      await userAPI.createControlProfile({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        username: formData.username.trim(),
        password: formData.securityKey,
        role: formData.role,
        department: formData.department,
        accessLevel: API_ACCESS_LEVEL_MAP[formData.accessLevel] || 'STANDARD',
      });

      setSubmitted(true);
      setFormData(initialFormData);
    } catch (error) {
      setErrors({ submit: parseApiError(error) || 'Failed to create control profile.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={goBack}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
              aria-label="Go back"
              type="button"
            >
              <ArrowLeft size={24} className="text-blue-400" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-white">Create Control Profile</h1>
              <p className="text-slate-400 mt-1">Provision an authenticated account for the report workspace</p>
            </div>
          </div>
          <button
            onClick={goBack}
            className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
            type="button"
          >
            Back to dashboard
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm font-semibold text-slate-300 mb-2">FULL NAME</span>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    className={`w-full px-4 py-3 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
                      errors.fullName ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-blue-500'
                    }`}
                  />
                  {errors.fullName && <p className="text-red-400 text-sm mt-1">{errors.fullName}</p>}
                </label>

                <label className="block">
                  <span className="block text-sm font-semibold text-slate-300 mb-2">EMAIL</span>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter email address"
                    className={`w-full px-4 py-3 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
                      errors.email ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-blue-500'
                    }`}
                  />
                  {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email}</p>}
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm font-semibold text-slate-300 mb-2">USERNAME</span>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    placeholder="Enter username"
                    className={`w-full px-4 py-3 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
                      errors.username ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-blue-500'
                    }`}
                  />
                  {errors.username && <p className="text-red-400 text-sm mt-1">{errors.username}</p>}
                </label>

                <label className="block">
                  <span className="block text-sm font-semibold text-slate-300 mb-2">SECURITY KEY</span>
                  <div className="relative">
                    <input
                      type={showSecurityKey ? 'text' : 'password'}
                      name="securityKey"
                      value={formData.securityKey}
                      onChange={handleInputChange}
                      placeholder="Enter security key"
                      className={`w-full px-4 py-3 bg-slate-800 border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
                        errors.securityKey ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-blue-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecurityKey((current) => !current)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                      aria-label={showSecurityKey ? 'Hide security key' : 'Show security key'}
                    >
                      {showSecurityKey ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {errors.securityKey && <p className="text-red-400 text-sm mt-1">{errors.securityKey}</p>}
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm font-semibold text-slate-300 mb-2">ROLE</span>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  >
                    {roles.map((role) => (
                      <option key={role.value} value={role.value} className="bg-slate-900 text-white">{role.label}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-sm font-semibold text-slate-300 mb-2">DEPARTMENT</span>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  >
                    {departments.map((department) => (
                      <option key={department.value} value={department.value} className="bg-slate-900 text-white">{department.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="block text-sm font-semibold text-slate-300 mb-2">ACCESS LEVEL</span>
                <select
                  name="accessLevel"
                  value={formData.accessLevel}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                >
                  {ACCESS_LEVEL_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value} className="bg-slate-900 text-white">{option.label}</option>
                  ))}
                </select>
                {currentAccessConfig && (
                  <p className="text-slate-400 text-sm mt-2">{currentAccessConfig.description}</p>
                )}
              </label>

              {errors.submit && (
                <div className="bg-red-900/20 border border-red-500 rounded-lg p-3 text-red-300">
                  {errors.submit}
                </div>
              )}

              {submitted && (
                <div className="bg-green-900/20 border border-green-500 rounded-lg p-3 text-green-300">
                  Control profile created successfully.
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 disabled:from-blue-900 disabled:to-blue-800 disabled:text-slate-400 text-white font-semibold rounded-lg transition-all transform hover:scale-[1.01] active:scale-[0.99]"
              >
                {submitting ? 'Creating Control Profile...' : 'Create Control Profile'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 sticky top-6">
              <h3 className="text-lg font-bold text-white mb-4">Access Level Details</h3>

              {currentAccessConfig && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-blue-400 mb-2">{currentAccessConfig.label}</h4>
                    <p className="text-sm text-slate-400 mb-3">{currentAccessConfig.description}</p>
                  </div>

                  <div>
                    <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">Permissions</h5>
                    <div className="space-y-2">
                      {currentAccessConfig.permissions.reports.viewOwn && <p className="text-sm text-slate-300">Yes - View own reports</p>}
                      {currentAccessConfig.permissions.reports.create && <p className="text-sm text-slate-300">Yes - Create reports</p>}
                      {currentAccessConfig.permissions.reports.viewAll && <p className="text-sm text-slate-300">Yes - View all reports</p>}
                      {currentAccessConfig.permissions.reports.approveReject && <p className="text-sm text-slate-300">Yes - Approve or reject reports</p>}
                      {currentAccessConfig.permissions.audit.viewLogs && <p className="text-sm text-slate-300">Yes - View audit logs</p>}
                    </div>
                  </div>

                  {currentAccessConfig.restrictions.length > 0 && (
                    <div>
                      <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">Restrictions</h5>
                      <div className="space-y-2">
                        {currentAccessConfig.restrictions.map((restriction) => (
                          <p key={restriction} className="text-sm text-slate-300">No - {restriction}</p>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wide mb-2">Typical Roles</h5>
                    <div className="flex flex-wrap gap-2">
                      {currentAccessConfig.typicalRoles.map((role) => (
                        <span key={role} className="inline-block px-2 py-1 bg-slate-700 text-slate-300 text-xs rounded">
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlProfile;
