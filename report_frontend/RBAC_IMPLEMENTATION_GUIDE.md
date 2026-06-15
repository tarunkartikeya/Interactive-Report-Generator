# Role-Based Access Control (RBAC) Implementation Guide

## Overview

This document explains the complete role-based access control system implemented for the Interactive UI Report application. It provides three distinct access levels that admins can assign to users when creating control profiles.

## Access Levels

### 1. **Standard Access** 👤
For regular users who create and view reports.

**Permissions:**
- View own reports
- Create new reports
- Edit own reports
- Delete own reports
- Export reports (PDF/Excel)
- View personal dashboard

**Typical Roles:** User, Report Creator, Employee

---

### 2. **Elevated Access** 🔹
For supervisors, managers, and administrators who manage reports across teams.

**Permissions:**
- ✓ All Standard Access permissions
- View all department reports
- Edit team reports
- Approve or reject reports
- Manage report templates
- Assign reports to users
- View department analytics
- Manage users within department

**Typical Roles:** Analyst, Team Lead, Manager, Admin, Super Admin

---

### 3. **Auditor Access** 🔹
For compliance and audit personnel who need visibility but should not modify data.

**Permissions:**
- View all reports across departments
- Access report history and versions
- View audit logs
- Download reports for auditing
- Track user activities
- Generate compliance reports

**Restrictions:**
- ❌ Cannot create reports
- ❌ Cannot edit reports
- ❌ Cannot delete reports
- ❌ Cannot approve reports

**Typical Roles:** Auditor, Internal Auditor, Compliance Officer

---

## Files Created

### 1. **Configuration Files**

#### `src/config/accessLevels.js`
Centralized configuration for all access levels and their permissions.

```javascript
// Import access levels
import { ACCESS_LEVELS, ALL_ACCESS_CONFIGS } from '@/config/accessLevels';

// Get a specific access level config
const standardConfig = ALL_ACCESS_CONFIGS['standard_access'];
```

### 2. **Utility Functions**

#### `src/utils/accessControl.js`
Helper functions for permission checking and access control logic.

**Available Functions:**

```javascript
import {
  hasPermission,
  canPerformReportAction,
  getAvailableActions,
  isManager,
  isAuditor,
  hasElevatedPrivileges,
  getAccessLevelConfig,
  formatAccessLevel,
} from '@/utils/accessControl';

// Check if user has a specific permission
hasPermission('standard_access', 'reports', 'create'); // true
hasPermission('auditor_access', 'reports', 'create'); // false

// Check if user can perform a report action
const report = { id: 1, owner: 'user123' };
canPerformReportAction('standard_access', 'create', report, 'user123'); // true
canPerformReportAction('auditor_access', 'create', report, 'user123'); // false

// Check role type
isAuditor('auditor_access'); // true
isManager('elevated_access'); // true

// Get all available actions
const actions = getAvailableActions('elevated_access');
```

### 3. **UI Components**

#### `src/pages/ControlProfile.jsx`
Admin page for creating user control profiles with access level assignment.

**Features:**
- Form for creating control profiles
- Real-time access level details display
- Validation and error handling
- Success feedback

**Usage:**
```jsx
import ControlProfile from '@/pages/ControlProfile';

// In your route
<Route path="/control-profile" element={<ControlProfile onBack={() => {}} />} />
```

#### `src/components/AccessLevelComparison.jsx`
Visual comparison table of all access levels and their permissions.

**Usage:**
```jsx
import AccessLevelComparison from '@/components/AccessLevelComparison';

<AccessLevelComparison />
```

#### `src/components/PermissionGuard.jsx`
Conditional rendering components for permission-based UI visibility.

**Available Components:**

```jsx
import {
  PermissionGuard,
  AuditorBlock,
  ReportActionGuard,
  AccessLevelBadge,
  RestrictedFeature,
} from '@/components/PermissionGuard';

// Show content only if user has permission
<PermissionGuard category="reports" permission="create">
  <button>Create Report</button>
</PermissionGuard>

// Show content unless user is an auditor
<AuditorBlock>
  <div>Auditors cannot see this</div>
</AuditorBlock>

// Check report-specific action permission
<ReportActionGuard action="edit" report={reportObj}>
  <button>Edit Report</button>
  <fallback>
    <p>You cannot edit this report</p>
  </fallback>
</ReportActionGuard>

// Display user's access level badge
<AccessLevelBadge />

// Show restricted feature message
<RestrictedFeature 
  feature="Report Approval"
  reason="Only managers and admins can approve reports"
/>
```

### 4. **API Service Updates**

#### `src/services/api.js`
Added new user management endpoints.

**New Endpoints:**
```javascript
import { userAPI } from '@/services/api';

// Create a control profile
userAPI.createControlProfile(profileData);

// Get all control profiles
userAPI.getControlProfiles();

// Update a control profile
userAPI.updateControlProfile(profileId, updatedData);

// Delete a control profile
userAPI.deleteControlProfile(profileId);

// Update user's access level
userAPI.updateUserAccessLevel(userId, 'elevated_access');
```

### 5. **Routing Updates**

#### `src/main.jsx`
Added new route for control profile management.

```jsx
// New AdminRoute guard
const AdminRoute = ({ children }) => {
  const { role } = useAuth();
  return ['ADMIN', 'MANAGER'].includes(role) 
    ? children 
    : <Navigate to="/dashboard" replace />;
};

// New route
<Route 
  path="control-profile" 
  element={<AdminRoute><ControlProfile /></AdminRoute>} 
/>
```

---

## Usage Examples

### Example 1: Create a Control Profile Form

```jsx
import { useState } from 'react';
import { userAPI } from '@/services/api';
import { ACCESS_LEVEL_OPTIONS } from '@/config/accessLevels';

function CreateUserForm() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    username: '',
    accessLevel: 'standard_access',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await userAPI.createControlProfile(formData);
      console.log('User created:', response.data);
    } catch (error) {
      console.error('Error creating user:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={formData.fullName}
        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
        placeholder="Full Name"
      />
      <select
        value={formData.accessLevel}
        onChange={(e) => setFormData({ ...formData, accessLevel: e.target.value })}
      >
        {ACCESS_LEVEL_OPTIONS.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button type="submit">Create User</button>
    </form>
  );
}
```

### Example 2: Conditionally Render Report Actions

```jsx
import { PermissionGuard, ReportActionGuard } from '@/components/PermissionGuard';

function ReportActions({ report }) {
  return (
    <div className="flex gap-2">
      <PermissionGuard category="reports" permission="create">
        <button>Create Report</button>
      </PermissionGuard>

      <ReportActionGuard action="edit" report={report}>
        <button>Edit Report</button>
      </ReportActionGuard>

      <ReportActionGuard action="approve" report={report}>
        <button>Approve Report</button>
      </ReportActionGuard>

      <PermissionGuard category="audit" permission="viewLogs" fallback={<div>Audit logs unavailable</div>}>
        <button>View Audit Logs</button>
      </PermissionGuard>
    </div>
  );
}
```

### Example 3: Protect Features by Access Level

```jsx
import { useAuth } from '@/context/AuthContext';
import { isManager, isAuditor } from '@/utils/accessControl';

function Dashboard() {
  const { profile } = useAuth();
  const userAccessLevel = profile?.accessLevel;

  return (
    <div>
      <h1>Dashboard</h1>

      {isManager(userAccessLevel) && (
        <section>
          <h2>Team Management</h2>
          {/* Manager-only features */}
        </section>
      )}

      {isAuditor(userAccessLevel) && (
        <section>
          <h2>Audit & Compliance</h2>
          {/* Auditor-only features */}
        </section>
      )}
    </div>
  );
}
```

---

## AuthContext Integration

The existing AuthContext has been updated to support the new access level system. The access level is stored as part of the user profile:

```javascript
// Login stores access level
login(username, token, role, {
  fullName: 'John Doe',
  email: 'john@example.com',
  accessLevel: 'elevated_access', // ← New
  department: 'Reporting',
});

// Access via useAuth hook
const { profile } = useAuth();
console.log(profile.accessLevel); // 'elevated_access'
```

---

## Backend Integration

The frontend expects the following from the backend:

### 1. **User Creation Endpoint**
```
POST /api/users/control-profile
Body: {
  fullName: string,
  email: string,
  username: string,
  securityKey: string,
  role: string,
  department: string,
  accessLevel: 'standard_access' | 'elevated_access' | 'auditor_access'
}
```

### 2. **Login Endpoint Response**
Include `access_level` or `accessLevel` in the response:
```json
{
  "access_token": "token",
  "user": {
    "username": "user123",
    "email": "user@example.com",
    "role": "Manager",
    "access_level": "elevated_access"
  }
}
```

### 3. **User Update Endpoint**
```
PUT /api/users/{userId}/access-level
Body: {
  accessLevel: 'standard_access' | 'elevated_access' | 'auditor_access'
}
```

---

## Best Practices

1. **Always check permissions on the server side** - Frontend checks are for UX only
2. **Use specific permission checks** - Don't rely on just checking the access level
3. **Combine with role checks** - Use both role and access level for comprehensive checks
4. **Provide clear feedback** - Show users why they can't perform an action
5. **Log access control decisions** - Track who accessed what and when
6. **Review permissions regularly** - Audit access levels and permissions quarterly
7. **Use PermissionGuard components** - Keep your code DRY with reusable components

---

## Customization

### Adding New Permissions

1. Update `src/config/accessLevels.js` to add new permission
2. Update the access level configs with the new permission
3. Use the new permission in your code:

```javascript
hasPermission('standard_access', 'newCategory', 'newPermission');
```

### Modifying Access Levels

Edit `src/config/accessLevels.js` and update the respective `*_ACCESS_CONFIG` object with new permissions.

### Adding New Access Levels

1. Create a new constant in `src/config/accessLevels.js`
2. Define its config object
3. Add to `ALL_ACCESS_CONFIGS`
4. Add to `ACCESS_LEVEL_OPTIONS`
5. Update utility functions if needed

---

## Migration Guide

If you have existing users without access levels:

```javascript
// Provide a default access level during login
const defaultAccessLevel = 'standard_access'; // or determine based on role

// Update AuthContext login call
login(username, token, role, {
  ...userProfile,
  accessLevel: userProfile.accessLevel || defaultAccessLevel,
});
```

---

## Testing

Use this in your test files:

```javascript
import { hasPermission, canPerformReportAction } from '@/utils/accessControl';

describe('Access Control', () => {
  it('should grant create permission to standard users', () => {
    expect(hasPermission('standard_access', 'reports', 'create')).toBe(true);
  });

  it('should deny create permission to auditors', () => {
    expect(hasPermission('auditor_access', 'reports', 'create')).toBe(false);
  });
});
```

---

## Summary

The role-based access control system is now fully integrated into your application. Admins can create control profiles with specific access levels that determine what users can and cannot do across the system. The implementation provides:

✅ Three comprehensive access levels
✅ Granular permission checking
✅ Reusable UI components
✅ Flexible utility functions
✅ Easy-to-maintain configuration
✅ Server-side ready API endpoints

For questions or to add new features, refer to the implementation files and this guide.
