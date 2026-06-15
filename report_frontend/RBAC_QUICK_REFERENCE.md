# RBAC Quick Reference

## Common Tasks

### 1. Check if user can create reports
```jsx
import { hasPermission } from '@/utils/accessControl';

const accessLevel = userProfile.accessLevel;
if (hasPermission(accessLevel, 'reports', 'create')) {
  // Show create report button
}
```

### 2. Show/hide UI based on permissions
```jsx
import { PermissionGuard } from '@/components/PermissionGuard';

<PermissionGuard category="reports" permission="approveReject">
  <ApprovalPanel />
</PermissionGuard>
```

### 3. Check if user is a manager
```jsx
import { isManager } from '@/utils/accessControl';

if (isManager(profile.accessLevel)) {
  // Show manager dashboard
}
```

### 4. Restrict auditor access
```jsx
import { AuditorBlock } from '@/components/PermissionGuard';

<AuditorBlock>
  <CreateReportForm />
</AuditorBlock>
```

### 5. Create user with access level
```jsx
import { userAPI } from '@/services/api';

const newUser = {
  fullName: 'John Doe',
  email: 'john@example.com',
  username: 'johndoe',
  accessLevel: 'elevated_access',
  role: 'Manager',
  department: 'Finance'
};

await userAPI.createControlProfile(newUser);
```

### 6. Update user access level
```jsx
import { userAPI } from '@/services/api';

await userAPI.updateUserAccessLevel(userId, 'auditor_access');
```

### 7. Display access level badge
```jsx
import { AccessLevelBadge } from '@/components/PermissionGuard';

<AccessLevelBadge /> // Shows user's current access level
```

### 8. Show permission comparison table
```jsx
import AccessLevelComparison from '@/components/AccessLevelComparison';

<AccessLevelComparison />
```

## Access Level Values

```javascript
'standard_access'   // Regular users
'elevated_access'   // Managers/Admins
'auditor_access'    // Auditors/Compliance
```

## Common Permissions

### Reports Permissions
- `reports.viewOwn` - Can view own reports
- `reports.create` - Can create reports
- `reports.editOwn` - Can edit own reports
- `reports.deleteOwn` - Can delete own reports
- `reports.export` - Can export reports
- `reports.viewAll` - Can view all reports
- `reports.editTeam` - Can edit team reports
- `reports.approveReject` - Can approve/reject reports

### Dashboard Permissions
- `dashboard.viewPersonal` - Can view personal dashboard
- `dashboard.viewDepartment` - Can view department dashboard
- `dashboard.viewAnalytics` - Can view analytics

### Audit Permissions
- `audit.viewLogs` - Can view audit logs
- `audit.viewHistory` - Can view report history
- `audit.downloadReports` - Can download reports
- `audit.trackActivities` - Can track user activities

## Permission by Access Level

| Permission | Standard | Elevated | Auditor |
|-----------|----------|----------|---------|
| View own reports | ✓ | ✓ | ✓ |
| Create reports | ✓ | ✓ | ✗ |
| Edit own reports | ✓ | ✓ | ✗ |
| View all reports | ✗ | ✓ | ✓ |
| Edit team reports | ✗ | ✓ | ✗ |
| Approve reports | ✗ | ✓ | ✗ |
| View audit logs | ✗ | ✗ | ✓ |
| Manage users | ✗ | ✓ | ✗ |

## Utility Functions Quick List

```javascript
// Permission checking
hasPermission(accessLevel, category, permission)
canPerformReportAction(accessLevel, action, report, userId)

// Role checking
isManager(accessLevel)
isAuditor(accessLevel)
hasElevatedPrivileges(accessLevel)

// Info retrieval
getAccessLevelConfig(accessLevel)
formatAccessLevel(accessLevel)
getAvailableActions(accessLevel)
```

## React Components Quick List

```jsx
// Guards
<PermissionGuard category="reports" permission="create" />
<AuditorBlock />
<ReportActionGuard action="edit" report={report} />

// Display
<AccessLevelBadge />
<RestrictedFeature feature="name" reason="reason" />
<AccessLevelComparison />
```

## API Endpoints

```javascript
POST   /api/users/control-profile           // Create
GET    /api/users/control-profiles          // List all
GET    /api/users/{id}                      // Get one
PUT    /api/users/control-profile/{id}      // Update
DELETE /api/users/control-profile/{id}      // Delete
PUT    /api/users/{id}/access-level         // Update access level
```

## Common Patterns

### Pattern 1: Show feature only for managers
```jsx
import { PermissionGuard } from '@/components/PermissionGuard';

<PermissionGuard category="users" permission="manage">
  <UserManagementPanel />
</PermissionGuard>
```

### Pattern 2: Show feature except for auditors
```jsx
import { AuditorBlock } from '@/components/PermissionGuard';

<AuditorBlock fallback={<div>Auditors cannot perform this action</div>}>
  <CreateForm />
</AuditorBlock>
```

### Pattern 3: Show different UI for different access levels
```jsx
import { getAccessLevelConfig } from '@/utils/accessControl';

const config = getAccessLevelConfig(profile.accessLevel);
const hasReportApproval = config.permissions.reports.approveReject;

return (
  <div>
    <h1>My Dashboard</h1>
    {hasReportApproval && <ApprovalQueue />}
  </div>
);
```

### Pattern 4: Protect page routes
```jsx
import { AdminRoute } from '@/main';

<Route 
  path="/control-profile" 
  element={<AdminRoute><ControlProfile /></AdminRoute>} 
/>
```

## Debugging

### Check what permissions a user has
```javascript
import { getAvailableActions } from '@/utils/accessControl';

const actions = getAvailableActions(profile.accessLevel);
console.log(actions);
```

### Check specific permission
```javascript
import { hasPermission } from '@/utils/accessControl';

console.log(hasPermission(profile.accessLevel, 'reports', 'approveReject'));
```

### Get full config for access level
```javascript
import { getAccessLevelConfig } from '@/utils/accessControl';

console.log(getAccessLevelConfig(profile.accessLevel));
```

## Integration Checklist

- [ ] Backend returns `access_level` in login response
- [ ] Control Profile page route added to main.jsx
- [ ] User creation form calls `userAPI.createControlProfile()`
- [ ] Login stores access level in profile
- [ ] Report actions check permissions before execution
- [ ] Dashboard shows access-level-appropriate content
- [ ] Audit/Analytics pages protected for managers only
- [ ] User profile displays access level badge
- [ ] Permission guards used for sensitive features
- [ ] API endpoints secured on backend (permission check)

## Troubleshooting

### Access level not showing after login
→ Ensure backend returns `access_level` or `accessLevel` in login response
→ Check AuthContext.jsx login function receives the access level

### Permissions not working
→ Verify `profile.accessLevel` matches expected values (`standard_access`, `elevated_access`, `auditor_access`)
→ Check permission category and name in `accessLevels.js`

### PermissionGuard always shows fallback
→ Check that user profile is loaded (not null)
→ Verify access level value in browser console

### Control Profile page not accessible
→ Ensure user has ADMIN or MANAGER role
→ Check that route is added to main.jsx with AdminRoute guard
