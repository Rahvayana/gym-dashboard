# Prompts for AI Backend Developer

## Option 1: Complete Implementation Prompt (Copy & Paste)

```
You are a Laravel/PHP backend developer. I need you to implement a Role-Based Access Control (RBAC) system with custom overrides for a Gym Management System API.

REQUIREMENTS:
1. Create 3 database tables: menus, role_menus, user_menus with the schema below
2. Create API endpoints for menu management and user permissions
3. Implement role templates and custom user overrides
4. Add proper authentication (JWT) and authorization (admin-only)

DATABASE SCHEMA:

Table 1 - menus:
- id (VARCHAR 50, PK)
- name (VARCHAR 100)
- path (VARCHAR 200)
- icon (VARCHAR 50)
- parent_id (VARCHAR 50, nullable, FK to menus.id)
- order (INT)
- description (TEXT, nullable)
- created_at, updated_at

Table 2 - role_menus:
- id (BIGINT, AUTO_INCREMENT, PK)
- role (VARCHAR 20) - values: admin, manager, receptionist, trainer
- menu_id (VARCHAR 50, FK to menus.id)
- UNIQUE(role, menu_id)
- created_at

Table 3 - user_menus:
- id (BIGINT, AUTO_INCREMENT, PK)
- user_id (BIGINT, FK to users.id)
- menu_id (VARCHAR 50, FK to menus.id)
- UNIQUE(user_id, menu_id)
- created_at

API ENDPOINTS TO CREATE:

1. GET /api/v1/menus
   - Returns: Flat list of all menus
   - Response: { success: true, data: [{ id, name, path, icon, parentId, order, description }] }

2. GET /api/v1/menus/tree
   - Returns: Hierarchical menu structure with children
   - Response: { success: true, data: [{ id, name, path, icon, parentId, order, children: [...] }] }

3. GET /api/v1/menus/roles/{role}
   - Parameter: role (admin|manager|receptionist|trainer)
   - Returns: { success: true, data: { role: "admin", menuIds: ["dashboard", "members", ...] } }

4. GET /api/v1/users/{id}/permissions
   - Returns: { success: true, data: { userId, role, grantedMenuIds: [], effectivePermissions: [] } }
   - Logic: effectivePermissions = union of role menus + custom granted menus

5. PUT /api/v1/users/{id}/permissions
   - Body: { role: "manager", grantedMenuIds: ["users", "reports"] }
   - Logic: Update user role, replace all custom menu grants
   - Returns: Updated permissions object

SEED DATA REQUIREMENTS:

Create these menus:
- dashboard, members, memberships, payments, sessions (PT Sessions), trainers, packages, reports, settings, users

Role templates:
- Admin: All menus
- Manager: All except user management
- Receptionist: dashboard, members, memberships, payments
- Trainer: dashboard, sessions, members

SECURITY:
- All endpoints require JWT authentication
- Permission endpoints (GET/PUT users/{id}/permissions) are ADMIN ONLY
- Users cannot modify their own permissions
- Validate all menu IDs exist
- Use parameterized queries/Eloquent ORM

Please implement:
1. Database migrations
2. Model relationships
3. Controllers with proper validation
4. Routes
5. Middleware for auth/admin check
6. Seed data for menus and roles
7. Error handling
8. Basic tests

The frontend is already built and expects these exact response formats. Ensure compatibility.
```

---

## Option 2: Quick Start Prompt (For Code Generation AI)

```
Create Laravel API endpoints for RBAC system with these 5 routes:

GET /api/v1/menus - return all menus from menus table
GET /api/v1/menus/tree - return menus with parent-child relationships
GET /api/v1/menus/roles/{role} - return menuIds for given role from role_menus table
GET /api/v1/users/{id}/permissions - return user's role + customMenus + effectivePermissions (union)
PUT /api/v1/users/{id}/permissions - update user role and custom menu grants

Tables:
menus(id, name, path, icon, parent_id, order, description)
role_menus(id, role, menu_id) - role templates
user_menus(id, user_id, menu_id) - custom overrides

Response format: { success: true, data: {...} }
Admin-only access for permission endpoints. JWT auth required.
```

---

## Option 3: For Human Backend Developer (Email/Message)

**Subject:** RBAC API Implementation Needed for Gym Management System

Hi! I need you to implement a Role-Based Access Control API for our gym management system. Here's what's needed:

**Database:**
3 tables - menus (menu definitions), role_menus (role templates), user_menus (custom overrides)

**5 API Endpoints:**
1. Get all menus (flat list)
2. Get menu tree (hierarchical)
3. Get role template (which menus a role has by default)
4. Get user permissions (their role + custom grants)
5. Update user permissions (change role and custom grants)

**Key Features:**
- Role templates provide default permissions
- Users can have additional custom menu grants
- Effective permissions = role menus + custom grants
- Admin-only access to manage permissions
- JWT authentication required

I've attached the full specification document (BACKEND_RBAC_IMPLEMENTATION.md) with complete database schema, API specs, seed data, and examples.

Frontend is already built and ready to integrate once these endpoints are complete.

Timeline: 5-8 hours estimated
Priority: High

Let me know if you have any questions!

---

## Tips for Best Results:

### For AI (ChatGPT, Claude, Copilot):
- Use Option 1 (Complete Implementation) - most detailed
- Provide the database schema explicitly
- Include response format examples
- Mention Laravel 10 / PHP 8.1+ explicitly
- Add "return exact JSON format" requirement

### For Human Developer:
- Send Option 3 (Email) + attach BACKEND_RBAC_IMPLEMENTATION.md
- Schedule a quick call to clarify requirements
- Provide API testing tool (Postman collection link if available)
- Share frontend code examples if needed

### For Code Review:
- Check all 5 endpoints work correctly
- Verify effective permissions calculation
- Test admin-only access restriction
- Validate error handling for invalid menu IDs
- Ensure response formats match specification

---

**Choose the option that best fits your development workflow!**
