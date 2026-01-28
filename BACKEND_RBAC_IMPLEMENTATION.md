# Backend RBAC Implementation Specification

## Overview
Implement a Role-Based Access Control (RBAC) system with custom overrides for the Gym Management System. The system allows role templates to define default permissions while enabling granular per-user overrides.

## Tech Stack
- **Framework:** Laravel 10+ / PHP 8.1+
- **Database:** MySQL 8.0+
- **API:** RESTful with JWT authentication
- **Base URL:** `http://localhost:8080/api/v1`

---

## Database Schema

### 1. Menus Table
```sql
CREATE TABLE menus (
  id VARCHAR(50) PRIMARY KEY COMMENT 'Unique menu identifier (e.g., dashboard, members)',
  name VARCHAR(100) NOT NULL COMMENT 'Display name',
  path VARCHAR(200) COMMENT 'URL path',
  icon VARCHAR(50) COMMENT 'Lucide icon name',
  parent_id VARCHAR(50) NULL COMMENT 'Parent menu ID for nested structure',
  `order` INT DEFAULT 0 COMMENT 'Display order',
  description TEXT COMMENT 'Optional description',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_parent_id (parent_id),
  INDEX idx_order (`order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 2. Role Menus Table (Role Templates)
```sql
CREATE TABLE role_menus (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  role VARCHAR(20) NOT NULL COMMENT 'admin, manager, receptionist, trainer',
  menu_id VARCHAR(50) NOT NULL COMMENT 'Reference to menus.id',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (menu_id) REFERENCES menus(id) ON DELETE CASCADE,
  UNIQUE KEY unique_role_menu (role, menu_id),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 3. User Menus Table (Custom Overrides)
```sql
CREATE TABLE user_menus (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL COMMENT 'Reference to users.id',
  menu_id VARCHAR(50) NOT NULL COMMENT 'Reference to menus.id',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_id) REFERENCES menus(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_menu (user_id, menu_id),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Menu Data Seeding

Insert default menu structure:
```sql
-- Main Menus
INSERT INTO menus (id, name, path, icon, parent_id, `order`) VALUES
('dashboard', 'Dashboard', '/dashboard', 'LayoutDashboard', NULL, 1),
('members', 'Members', '/dashboard/members', 'Users', NULL, 2),
('memberships', 'Memberships', '/dashboard/memberships', 'CreditCard', NULL, 3),
('payments', 'Payments', '/dashboard/payments', 'DollarSign', NULL, 4),
('sessions', 'PT Sessions', '/dashboard/pt-sessions', 'Dumbbell', NULL, 5),
('trainers', 'Trainers', '/dashboard/trainers', 'UserCog', NULL, 6),
('packages', 'Packages', '/dashboard/packages', 'Package', NULL, 7),
('reports', 'Reports', '/dashboard/reports', 'BarChart3', NULL, 8),
('settings', 'Settings', '/dashboard/settings', 'Settings', NULL, 9),
('users', 'User Management', '/dashboard/users', 'Shield', NULL, 10);

-- Sub-menus (optional, for hierarchical structure)
-- Example: Reports sub-menus
INSERT INTO menus (id, name, path, icon, parent_id, `order`) VALUES
('reports-revenue', 'Revenue Reports', '/dashboard/reports#revenue', NULL, 'reports', 1),
('reports-attendance', 'Attendance Reports', '/dashboard/reports#attendance', NULL, 'reports', 2),
('reports-membership', 'Membership Reports', '/dashboard/reports#membership', NULL, 'reports', 3);
```

### Role Template Seeding
```sql
-- Admin: Full access to everything
INSERT INTO role_menus (role, menu_id)
SELECT 'admin', id FROM menus;

-- Manager: Most features except user management
INSERT INTO role_menus (role, menu_id) VALUES
('manager', 'dashboard'),
('manager', 'members'),
('manager', 'memberships'),
('manager', 'payments'),
('manager', 'sessions'),
('manager', 'trainers'),
('manager', 'packages'),
('manager', 'reports'),
('manager', 'settings');

-- Receptionist: Basic operations
INSERT INTO role_menus (role, menu_id) VALUES
('receptionist', 'dashboard'),
('receptionist', 'members'),
('receptionist', 'memberships'),
('receptionist', 'payments'),
('receptionist', 'attendance');

-- Trainer: Limited access
INSERT INTO role_menus (role, menu_id) VALUES
('trainer', 'dashboard'),
('trainer', 'sessions'),
('trainer', 'members');
```

---

## API Endpoints Specification

### 1. GET /api/v1/menus
Get all menus as a flat list.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "dashboard",
      "name": "Dashboard",
      "path": "/dashboard",
      "icon": "LayoutDashboard",
      "parentId": null,
      "order": 1,
      "description": null
    },
    {
      "id": "members",
      "name": "Members",
      "path": "/dashboard/members",
      "icon": "Users",
      "parentId": null,
      "order": 2,
      "description": null
    }
  ]
}
```

### 2. GET /api/v1/menus/tree
Get menus in hierarchical structure (parent-child relationships).

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "dashboard",
      "name": "Dashboard",
      "path": "/dashboard",
      "icon": "LayoutDashboard",
      "parentId": null,
      "order": 1,
      "description": null,
      "children": []
    },
    {
      "id": "reports",
      "name": "Reports",
      "path": "/dashboard/reports",
      "icon": "BarChart3",
      "parentId": null,
      "order": 8,
      "description": null,
      "children": [
        {
          "id": "reports-revenue",
          "name": "Revenue Reports",
          "path": "/dashboard/reports#revenue",
          "icon": null,
          "parentId": "reports",
          "order": 1,
          "description": null,
          "children": []
        }
      ]
    }
  ]
}
```

### 3. GET /api/v1/menus/roles/{role}
Get the menu template for a specific role.

**URL Parameters:**
- `role`: One of `admin`, `manager`, `receptionist`, `trainer`

**Response:**
```json
{
  "success": true,
  "data": {
    "role": "manager",
    "menuIds": ["dashboard", "members", "memberships", "payments", "sessions", "trainers", "packages", "reports", "settings"]
  }
}
```

### 4. GET /api/v1/users/{id}/permissions
Get a user's permissions including role, custom menu grants, and effective permissions.

**URL Parameters:**
- `id`: User ID

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": 5,
    "role": "manager",
    "grantedMenuIds": ["users", "dashboard", "members"],
    "effectivePermissions": ["dashboard", "members", "memberships", "payments", "sessions", "trainers", "packages", "reports", "settings", "users"]
  }
}
```

**Logic:**
- `grantedMenuIds`: Menus explicitly granted to this user (custom overrides)
- `effectivePermissions`: Union of role menus + custom granted menus

### 5. PUT /api/v1/users/{id}/permissions
Update a user's permissions (role and custom menu grants).

**URL Parameters:**
- `id`: User ID

**Request Body:**
```json
{
  "role": "manager",
  "grantedMenuIds": ["users", "reports"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": 5,
    "role": "manager",
    "grantedMenuIds": ["users", "reports"],
    "effectivePermissions": ["dashboard", "members", "memberships", "payments", "sessions", "trainers", "packages", "reports", "settings", "users"]
  }
}
```

**Logic:**
1. Update the user's role in the `users` table
2. Delete all existing rows in `user_menus` for this user
3. Insert new rows into `user_menus` for each menu in `grantedMenuIds`
4. Return the updated permissions

---

## Implementation Guidelines

### 1. Controller Structure
Create `MenuController.php` with these methods:
```php
class MenuController extends Controller
{
    public function index() // GET /menus
    public function tree() // GET /menus/tree
    public function getRoleTemplate($role) // GET /menus/roles/{role}
}

class UserPermissionController extends Controller
{
    public function show($userId) // GET /users/{id}/permissions
    public function update(Request $request, $userId) // PUT /users/{id}/permissions
}
```

### 2. Model Relationships

**Menu Model:**
```php
class Menu extends Model
{
    public function parent()
    {
        return $this->belongsTo(Menu::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(Menu::class, 'parent_id')->orderBy('order');
    }

    public function roles()
    {
        return $this->belongsToMany(Role::class, 'role_menus', 'menu_id', 'role');
    }

    public function users()
    {
        return $this->belongsToMany(User::class, 'user_menus', 'menu_id', 'user_id');
    }
}
```

**User Model (add):**
```php
public function grantedMenus()
{
    return $this->belongsToMany(Menu::class, 'user_menus', 'user_id', 'menu_id');
}

public function getEffectivePermissionsAttribute()
{
    // Get menus from role template
    $roleMenus = DB::table('role_menus')
        ->where('role', $this->role)
        ->pluck('menu_id')
        ->toArray();

    // Get custom granted menus
    $customMenus = $this->grantedMenus()
        ->pluck('menus.id')
        ->toArray();

    // Return unique union
    return array_values(array_unique(array_merge($roleMenus, $customMenus)));
}
```

### 3. Routes (api.php)
```php
// Menu routes
Route::get('/menus', [MenuController::class, 'index']);
Route::get('/menus/tree', [MenuController::class, 'tree']);
Route::get('/menus/roles/{role}', [MenuController::class, 'getRoleTemplate']);

// User permission routes
Route::get('/users/{id}/permissions', [UserPermissionController::class, 'show']);
Route::put('/users/{id}/permissions', [UserPermissionController::class, 'update']);
```

### 4. Validation Rules

**Update Permissions Request:**
```php
public function rules()
{
    return [
        'role' => 'required|in:admin,manager,receptionist,trainer',
        'grantedMenuIds' => 'array',
        'grantedMenuIds.*' => 'exists:menus,id'
    ];
}
```

---

## Security Considerations

1. **Authentication Required**: All endpoints require valid JWT token
2. **Authorization**: Only `admin` role should be able to:
   - View all users' permissions
   - Update user permissions
3. **Input Validation**: Validate all menu IDs exist in menus table
4. **SQL Injection**: Use parameterized queries / Eloquent ORM
5. **Authorization Checks**:
```php
public function update(Request $request, $userId)
{
    // Only admins can manage permissions
    if (auth()->user()->role !== 'admin') {
        return response()->json([
            'success' => false,
            'message' => 'Access denied. Admin only.'
        ], 403);
    }

    // Users cannot modify their own permissions
    if (auth()->id() == $userId) {
        return response()->json([
            'success' => false,
            'message' => 'Cannot modify your own permissions.'
        ], 403);
    }

    // ... rest of implementation
}
```

---

## Testing Requirements

Create tests for:

1. **Menu Endpoints:**
   - Get all menus returns flat list
   - Get menu tree returns hierarchical structure
   - Get role template returns correct menus for each role

2. **Permission Endpoints:**
   - Get user permissions returns role + custom menus
   - Effective permissions is union of role + custom
   - Update permissions modifies user_menus table
   - Updating role also updates effective permissions

3. **Edge Cases:**
   - Empty grantedMenuIds (no custom overrides)
   - Invalid menu IDs rejected
   - Non-existent user returns 404
   - Admin cannot modify own permissions
   - Non-admin cannot access permission endpoints

---

## Sample API Calls for Testing

```bash
# 1. Get all menus
curl -X GET "http://localhost:8080/api/v1/menus" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# 2. Get menu tree
curl -X GET "http://localhost:8080/api/v1/menus/tree" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# 3. Get manager role template
curl -X GET "http://localhost:8080/api/v1/menus/roles/manager" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# 4. Get user permissions
curl -X GET "http://localhost:8080/api/v1/users/5/permissions" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# 5. Update user permissions
curl -X PUT "http://localhost:8080/api/v1/users/5/permissions" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "manager",
    "grantedMenuIds": ["users", "reports", "settings"]
  }'
```

---

## Frontend Integration Notes

The frontend expects:
- All responses wrapped in `{ success: true, data: ... }`
- HTTP status codes: 200 for success, 4xx/5xx for errors
- Error response format: `{ success: false, message: "Error description" }`
- Timestamps in ISO 8601 format
- IDs as strings (for menus) or integers (for users)

---

## Completion Checklist

- [ ] Create database migration files
- [ ] Run database migrations
- [ ] Seed menu data
- [ ] Seed role templates
- [ ] Create Menu model with relationships
- [ ] Create MenuController with 3 methods
- [ ] Create UserPermissionController with 2 methods
- [ ] Add routes to api.php
- [ ] Implement authentication middleware
- [ ] Implement authorization checks
- [ ] Add validation rules
- [ ] Test all endpoints with Postman/curl
- [ ] Add error handling
- [ ] Write unit tests
- [ ] Document API in Swagger/Postman
- [ ] Deploy to staging environment
- [ ] Frontend integration testing

---

## Estimated Timeline

- Database Setup: 1-2 hours
- Backend Implementation: 3-4 hours
- Testing & Bug Fixes: 1-2 hours
- **Total: 5-8 hours**

---

## Support & Questions

If you have any questions during implementation, refer to:
- Frontend code in `src/services/menu-service.ts` for expected response formats
- Frontend types in `src/types/rbac.ts` for data structures
- Frontend component in `src/components/users/permission-settings.tsx` for UI expectations

Please ensure all responses match the exact format specified above for seamless frontend integration.
