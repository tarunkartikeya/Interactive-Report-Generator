# RBAC System Architecture

## System Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        ADMIN USER                               │
└─────────────────────────────────────────────────────────────────┘
                              ↓
                    /control-profile route
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                   ControlProfile.jsx                            │
│                 (Create Control Profile Page)                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Form Fields:                                             │  │
│  │  • Full Name                                              │  │
│  │  • Email                                                  │  │
│  │  • Username                                               │  │
│  │  • Security Key                                           │  │
│  │  • Role (dropdown)                                        │  │
│  │  • Department (dropdown)                                  │  │
│  │  • Access Level (dropdown)                                │  │
│  │                                                           │  │
│  │  Real-time Permission Display ←────────────────┐          │  │
│  └───────────────────────────────────────────────┼──────────┘  │
│                                                  │               │
└────────────────────────────┬────────────────────┼───────────────┘
                             │                    │
                             ↓                    │
              POST /api/users/control-profile     │
                             │                    │
                      ┌──────▼───────┐            │
                      │   BACKEND    │            │
                      │   Validates  │            │
                      │   & Stores   │            │
                      └──────┬───────┘            │
                             │                    │
                             ↓                    │
        ┌──────────────────────────────────┐      │
        │  accessLevels.js Config          │◄─────┘
        │  (Permission Matrix)             │
        │                                  │
        │  Standard Access:                │
        │  • viewOwn, create, editOwn...  │
        │                                  │
        │  Elevated Access:                │
        │  • viewAll, editTeam, approve..  │
        │                                  │
        │  Auditor Access:                 │
        │  • viewAll, viewLogs, track...   │
        └──────────────────────────────────┘
                      ▲
                      │
        ┌─────────────┴──────────────┐
        │                            │
  ┌─────▼──────────┐        ┌───────▼──────┐
  │ accessControl  │        │ PermissionGuard
  │ Utilities      │        │ Components
  │                │        │
  │ Functions:     │        │ • Guard
  │ • hasPermission│        │ • AuditorBlock
  │ • isManager    │        │ • ActionGuard
  │ • isAuditor    │        │ • Badge
  │ • canPerform   │        │ • Comparison
  │   Action       │        └────┬─────────┘
  └────────────────┘             │
           │                      │
           └──────────┬───────────┘
                      │
        ┌─────────────▼──────────────┐
        │   APPLICATION COMPONENTS   │
        │   (Any Page/Component)     │
        │                            │
        │  Example: ReportHistory    │
        │  ┌──────────────────────┐  │
        │  │ <PermissionGuard     │  │
        │  │   category="reports" │  │
        │  │   permission="create"│  │
        │  │ >                    │  │
        │  │   <CreateButton />   │  │
        │  │ </PermissionGuard>   │  │
        │  └──────────────────────┘  │
        │                            │
        │  Checks:                   │
        │  1. Get user accessLevel   │
        │  2. Look up in config      │
        │  3. Conditionally render   │
        └────────────────────────────┘
```

---

## Data Flow

### 1. User Login Flow

```
┌──────────────────────────────┐
│ User Submits Login           │
│ (username, password)         │
└──────────────┬───────────────┘
               │
               ↓
┌──────────────────────────────┐
│ API Call: /api/auth/login    │
│ (via authAPI.login)          │
└──────────────┬───────────────┘
               │
               ↓
┌──────────────────────────────┐
│ Backend Returns:             │
│ {                            │
│   access_token: "...",       │
│   user: {                    │
│     username: "john",        │
│     role: "Manager",         │
│     access_level:            │  ← Key: Access Level
│       "elevated_access"      │
│   }                          │
│ }                            │
└──────────────┬───────────────┘
               │
               ↓
┌──────────────────────────────┐
│ AuthContext.login() Called   │
│ - Token stored in context    │
│ - User stored in context     │
│ - Profile stored in context  │
│   with accessLevel           │
│ - All saved to localStorage  │
└──────────────┬───────────────┘
               │
               ↓
┌──────────────────────────────┐
│ User Profile Ready:          │
│ {                            │
│   username: "john",          │
│   accessLevel:               │
│     "elevated_access"        │ ← Available for permission checks
│   role: "Manager"            │
│ }                            │
└──────────────────────────────┘
```

### 2. Permission Check Flow

```
┌──────────────────────────────┐
│ Component/Utility needs to   │
│ check permission             │
│ (e.g., can user create?)     │
└──────────────┬───────────────┘
               │
               ↓
┌──────────────────────────────┐
│ hasPermission() Called:       │
│ hasPermission(              │
│   "elevated_access",        │
│   "reports",                │
│   "create"                  │
│ )                           │
└──────────────┬───────────────┘
               │
               ↓
┌──────────────────────────────┐
│ Look Up in Config:           │
│ ALL_ACCESS_CONFIGS[          │
│   "elevated_access"          │
│ ]                            │
│ .permissions                 │
│ .reports                     │
│ .create                      │
└──────────────┬───────────────┘
               │
               ↓
┌──────────────────────────────┐
│ Return: true or false        │
│                              │
│ true  → User CAN perform     │
│ false → User CANNOT perform  │
└──────────────────────────────┘
```

### 3. Conditional Rendering Flow

```
┌─────────────────────────────────┐
│ <PermissionGuard>               │
│   category="reports"            │
│   permission="approveReject"     │
│ >                               │
│   <ApprovalButton />            │
│ </PermissionGuard>              │
└────────────┬────────────────────┘
             │
             ↓
┌─────────────────────────────────┐
│ useAuth() hook gets:            │
│ const { profile } = useAuth()   │
│ userAccessLevel =               │
│   profile.accessLevel           │
└────────────┬────────────────────┘
             │
             ↓
┌─────────────────────────────────┐
│ hasPermission(                  │
│   userAccessLevel,              │
│   "reports",                    │
│   "approveReject"               │
│ )                               │
└────────────┬────────────────────┘
             │
        ┌────┴────┐
        │          │
        ↓          ↓
   TRUE      FALSE
        │          │
        ↓          ↓
   Show      Show
   Button    Fallback
        │          │
        └────┬─────┘
             │
             ↓
        Component
        Rendered
```

---

## Component Hierarchy

```
Application Root
│
├── AuthProvider (AuthContext.jsx)
│   └── Profile & Token Management
│
├── Routes
│   ├── /login → Login.jsx
│   ├── /signup → Signup.jsx
│   └── / (Protected)
│       ├── /dashboard → Dashboard.jsx
│       ├── /generate → ReportGenerator.jsx
│       ├── /history → ReportHistory.jsx
│       │   └── Uses: <PermissionGuard>
│       ├── /preview/:id → ReportPreview.jsx
│       ├── /search → SemanticSearch.jsx
│       │   └── Uses: <PermissionGuard>
│       ├── /analytics → AdminAnalytics.jsx
│       │   └── Uses: <PermissionGuard>
│       └── /control-profile → ControlProfile.jsx
│           └── AdminRoute Guard
│               └── Uses: Access Level Config
│
└── Shared Components
    ├── PermissionGuard.jsx
    │   ├── <PermissionGuard>
    │   ├── <AuditorBlock>
    │   ├── <ReportActionGuard>
    │   ├── <AccessLevelBadge>
    │   └── <RestrictedFeature>
    │
    └── AccessLevelComparison.jsx
        └── Permission Comparison Table
```

---

## Permission Lookup Table

```
Access Level
    │
    ├── config/accessLevels.js
    │   │
    │   ├── STANDARD_ACCESS_CONFIG
    │   │   └── .permissions
    │   │       ├── .reports { viewOwn: true, create: true, ... }
    │   │       ├── .dashboard { viewPersonal: true, ... }
    │   │       ├── .templates { view: true, ... }
    │   │       ├── .users { manage: false, ... }
    │   │       └── .audit { viewLogs: false, ... }
    │   │
    │   ├── ELEVATED_ACCESS_CONFIG
    │   │   └── .permissions
    │   │       ├── .reports { viewOwn: true, create: true, viewAll: true, ... }
    │   │       ├── .dashboard { viewPersonal: true, viewDepartment: true, ... }
    │   │       ├── .templates { view: true, create: true, manage: true, ... }
    │   │       ├── .users { manage: true, assign: true, ... }
    │   │       └── .audit { ... }
    │   │
    │   └── AUDITOR_ACCESS_CONFIG
    │       └── .permissions
    │           ├── .reports { viewOwn: true, create: false, viewAll: true, ... }
    │           ├── .dashboard { viewPersonal: false, viewDepartment: true, ... }
    │           ├── .templates { view: true, create: false, ... }
    │           ├── .users { manage: false, ... }
    │           └── .audit { viewLogs: true, viewHistory: true, ... }
    │
    └── ALL_ACCESS_CONFIGS
        └── Map lookup: { 'standard_access': {...}, 'elevated_access': {...}, ... }
```

---

## State Management

```
Browser LocalStorage
│
├── user_name: "johndoe"
├── access_token: "eyJhbGc..."
├── user_role: "Manager"
└── user_profile: JSON
    {
      username: "johndoe",
      fullName: "John Doe",
      email: "john@example.com",
      role: "Manager",
      department: "Finance",
      accessLevel: "elevated_access"
    }
         │
         ↓
    AuthContext
    │
    ├── user: "johndoe"
    ├── token: "eyJhbGc..."
    ├── role: "Manager"
    └── profile: {
          username: "johndoe",
          accessLevel: "elevated_access",
          ...
        }
    
         │
         ↓
    Available to all components via useAuth()
    const { profile } = useAuth()
    profile.accessLevel → "elevated_access"
```

---

## API Integration Points

```
Frontend                          Backend
    │                                 │
    │ GET /api/auth/login             │
    ├────────────────────────────────→│
    │                                 │
    │ Returns: access_level           │
    │← ────────────────────────────────┤
    │                                 │
    │ Store in AuthContext            │
    │ (Automatic via login())         │
    │                                 │
    └─────────────────────────────────┘
    
    │ POST /api/users/control-profile │
    ├────────────────────────────────→│
    │ Body: {accessLevel, role, ...}  │
    │                                 │
    │ Validate & Store                │
    │← ────────────────────────────────┤
    │ Returns: Created user            │
    │                                 │
    │ PUT /api/users/{id}/access-level│
    ├────────────────────────────────→│
    │ Body: {accessLevel}              │
    │                                 │
    │ Update user's access level      │
    │← ────────────────────────────────┤
    │ Returns: Success message        │
    │                                 │
```

---

## Security Layers

```
┌────────────────────────────────────────────────────────┐
│ LAYER 1: Frontend Permission Checks                    │
│ - hasPermission() functions                            │
│ - PermissionGuard components                           │
│ - Quick UX feedback                                    │
│ Purpose: Better user experience                        │
└────────────────────────────────────────────────────────┘
                        ▼
┌────────────────────────────────────────────────────────┐
│ LAYER 2: API Request                                   │
│ - Axios interceptor adds token                         │
│ - Token contains user info (if JWT)                    │
│ Purpose: Identify user                                 │
└────────────────────────────────────────────────────────┘
                        ▼
┌────────────────────────────────────────────────────────┐
│ LAYER 3: Backend Authorization (CRITICAL!)            │
│ - Verify token                                         │
│ - Check user's access level                           │
│ - Verify permission for action                        │
│ - Allow or deny request                               │
│ Purpose: ACTUAL SECURITY                              │
│                                                        │
│ ⚠️  IMPORTANT: Don't rely only on frontend checks!    │
└────────────────────────────────────────────────────────┘
```

---

## Extension Points

To add new permissions, modify:

```
1. src/config/accessLevels.js
   └── Add to appropriate access level config
       └── obj.permissions.newCategory.newPermission = true/false

2. Optionally: src/utils/accessControl.js
   └── Add specialized checking function if needed

3. Use in components:
   └── hasPermission(level, "newCategory", "newPermission")
```

---

## Performance Optimization

```
Operation                       Time Complexity    Space Complexity
──────────────────────────────────────────────────────────────────
hasPermission()                 O(1)              O(1)
Check all permissions           O(n)              O(n)
Get access level config         O(1)              O(1)
PermissionGuard render          O(1)              O(1)
Compare access levels           O(1)              O(1)

Total Config Size: ~3KB (negligible)
Cached in Memory: Yes
Re-computed: Never (unless profile changes)
```

---

## Summary

The RBAC system provides:

1. **Configuration Layer** - Centralized permission definitions
2. **Utility Layer** - Efficient permission checking functions
3. **Component Layer** - Reusable React components
4. **Integration Layer** - API endpoints and routing
5. **Security Layer** - Frontend checks + backend validation

All layers work together to provide a secure, maintainable, and user-friendly access control system.
