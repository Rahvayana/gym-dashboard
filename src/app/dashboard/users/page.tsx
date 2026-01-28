'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService, menuService } from '@/services';
import { useLanguage } from '@/contexts';
import { useAuth } from '@/contexts';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Badge,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Checkbox,
} from '@/components/ui';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Users,
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Lock,
  Unlock,
  Shield,
  ShieldCheck,
  UserCog,
  HeadphonesIcon,
  Dumbbell,
} from 'lucide-react';
import { UserType } from '@/types';
import type { UpdateUserRequest } from '@/types/user-management';
import { formatDate } from '@/utils/format';
import { PermissionSettings } from '@/components/users/permission-settings';

export default function UsersPage() {
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const limit = 10;
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'permissions'>('basic');

  // Form state
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    name: '',
    role: 'receptionist' as 'admin' | 'receptionist' | 'trainer' | 'manager',
    phone: '',
    selectedMenus: [] as string[],
  });

  const { data, isLoading } = useQuery({
    queryKey: ['users', { page, limit, search, role: roleFilter, is_active: statusFilter === 'all' ? undefined : statusFilter === 'active' }],
    queryFn: () => userService.getUsers({
      page,
      limit,
      search: search || undefined,
      role: roleFilter === 'all' ? undefined : roleFilter,
      is_active: statusFilter === 'all' ? undefined : statusFilter === 'active',
    }),
  });

  const { data: stats } = useQuery({
    queryKey: ['user-stats'],
    queryFn: () => userService.getUserStats(),
  });

  const createMutation = useMutation({
    mutationFn: userService.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
      setIsCreateDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateUserRequest }) =>
      userService.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
      setIsEditDialogOpen(false);
      setSelectedUser(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: userService.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
      setIsDeleteDialogOpen(false);
      setSelectedUser(null);
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      userService.toggleUserStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
    },
  });

  const resetForm = () => {
    setActiveTab('basic');
    setFormData({
      username: '',
      email: '',
      password: '',
      name: '',
      role: 'receptionist',
      phone: '',
      selectedMenus: [],
    });
  };

  const handleCreateUser = () => {
    createMutation.mutate(formData);
  };

  const handleUpdateUser = () => {
    if (selectedUser) {
      const { password, username, ...updateData } = formData;
      updateMutation.mutate({ id: selectedUser.id, data: updateData });
    }
  };

  const handleEditUser = async (user: UserType) => {
    setSelectedUser(user);

    // Fetch user permissions
    let selectedMenus: string[] = [];
    try {
      const permissions = await menuService.getUserPermissions(user.id);
      selectedMenus = permissions.grantedMenuIds || [];
    } catch (error) {
      console.error('Failed to fetch user permissions:', error);
      selectedMenus = [];
    }

    setFormData({
      username: user.username,
      email: user.email,
      password: '',
      name: user.name,
      role: user.role,
      phone: '',
      selectedMenus,
    });
    setIsEditDialogOpen(true);
  };

  const handleDeleteUser = (user: UserType) => {
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };

  const handleToggleStatus = (user: UserType) => {
    toggleStatusMutation.mutate({
      id: user.id,
      isActive: !user.is_active,
    });
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'destructive';
      case 'manager':
        return 'default';
      case 'receptionist':
        return 'secondary';
      case 'trainer':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return Shield;
      case 'manager':
        return ShieldCheck;
      case 'receptionist':
        return HeadphonesIcon;
      case 'trainer':
        return Dumbbell;
      default:
        return UserCog;
    }
  };

  const users = data?.data || [];
  const pagination = data?.pagination;

  // Check if current user is admin
  if (currentUser?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Shield className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">{t('access_denied') || 'Access Denied'}</h2>
        <p className="text-muted-foreground">{t('admin_only') || 'Only administrators can access this page'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Users className="h-8 w-8" />
            {t('user_management') || 'User Management'}
          </h1>
          <p className="text-muted-foreground mt-2">
            {t('user_management_desc') || 'Manage system users and their permissions'}
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} className="shadow-sm">
          <Plus className="h-4 w-4 mr-2" />
          {t('add_user') || 'Add User'}
        </Button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('total_users') || 'Total Users'}</p>
                  <p className="text-2xl font-bold mt-1">{stats.total_users}</p>
                </div>
                <Users className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('active') || 'Active'}</p>
                  <p className="text-2xl font-bold mt-1 text-green-600">{stats.active_users}</p>
                </div>
                <ShieldCheck className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('admins') || 'Admins'}</p>
                  <p className="text-2xl font-bold mt-1">{stats.admins}</p>
                </div>
                <Shield className="h-8 w-8 text-destructive" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('trainers') || 'Trainers'}</p>
                  <p className="text-2xl font-bold mt-1">{stats.trainers}</p>
                </div>
                <Dumbbell className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('search_users') || 'Search users...'}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={roleFilter} onValueChange={(value) => { setRoleFilter(value); setPage(1); }}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder={t('all_roles') || 'All Roles'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('all_roles') || 'All Roles'}</SelectItem>
                <SelectItem value="admin">{t('admin') || 'Admin'}</SelectItem>
                <SelectItem value="manager">{t('manager') || 'Manager'}</SelectItem>
                <SelectItem value="receptionist">{t('receptionist') || 'Receptionist'}</SelectItem>
                <SelectItem value="trainer">{t('trainer') || 'Trainer'}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(value) => { setStatusFilter(value); setPage(1); }}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder={t('all_status') || 'All Status'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('all_status') || 'All Status'}</SelectItem>
                <SelectItem value="active">{t('active') || 'Active'}</SelectItem>
                <SelectItem value="inactive">{t('inactive') || 'Inactive'}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('user') || 'User'}</TableHead>
                <TableHead>{t('email') || 'Email'}</TableHead>
                <TableHead>{t('role') || 'Role'}</TableHead>
                <TableHead>{t('status') || 'Status'}</TableHead>
                <TableHead>{t('created') || 'Created'}</TableHead>
                <TableHead className="text-right">{t('actions') || 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-primary"></div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    {t('no_users_found') || 'No users found'}
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => {
                  const RoleIcon = getRoleIcon(user.role);
                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-muted-foreground">@{user.username}</div>
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={getRoleBadgeColor(user.role)} className="gap-1">
                          <RoleIcon className="h-3 w-3" />
                          {t(user.role) || user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.is_active ? 'success' : 'secondary'}>
                          {user.is_active ? (t('active') || 'Active') : (t('inactive') || 'Inactive')}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(user.created_at)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditUser(user)}>
                              <Edit className="h-4 w-4 mr-2" />
                              {t('edit') || 'Edit'}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleToggleStatus(user)}>
                              {user.is_active ? (
                                <>
                                  <Lock className="h-4 w-4 mr-2" />
                                  {t('deactivate') || 'Deactivate'}
                                </>
                              ) : (
                                <>
                                  <Unlock className="h-4 w-4 mr-2" />
                                  {t('activate') || 'Activate'}
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDeleteUser(user)}
                              className="text-destructive focus:text-destructive"
                              disabled={user.id === currentUser?.id}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              {user.id === currentUser?.id
                                ? (t('cannot_delete_self') || 'Cannot delete yourself')
                                : (t('delete') || 'Delete')}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>

          {/* Pagination */}
          {pagination && pagination.total_pages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t">
              <p className="text-sm text-muted-foreground">
                {t('showing') || 'Showing'} {(page - 1) * limit + 1} {t('to') || 'to'}{' '}
                {Math.min(page * limit, pagination.total)} {t('of') || 'of'} {pagination.total}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  {t('previous') || 'Previous'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page === pagination.total_pages}
                >
                  {t('next') || 'Next'}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create User Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={(open) => { if (!open) resetForm(); setIsCreateDialogOpen(open); }}>
        <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{t('add_user') || 'Add User'}</DialogTitle>
            <DialogDescription>
              {t('add_user_desc') || 'Create a new system user account'}
            </DialogDescription>
          </DialogHeader>
          <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="basic">{t('basic_info') || 'Basic Information'}</TabsTrigger>
              <TabsTrigger value="permissions">{t('permissions') || 'Permissions'}</TabsTrigger>
            </TabsList>
            <div className="flex-1 overflow-y-auto mt-4">
              <TabsContent value="basic" className="space-y-4 m-0">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">{t('username') || 'Username'}</Label>
                    <Input
                      id="username"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      placeholder="johndoe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">{t('full_name') || 'Full Name'}</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">{t('email') || 'Email'}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">{t('password') || 'Password'}</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="role">{t('role') || 'Role'}</Label>
                    <Select
                      value={formData.role}
                      onValueChange={(value) => setFormData({ ...formData, role: value as any })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">{t('admin') || 'Admin'}</SelectItem>
                        <SelectItem value="manager">{t('manager') || 'Manager'}</SelectItem>
                        <SelectItem value="receptionist">{t('receptionist') || 'Receptionist'}</SelectItem>
                        <SelectItem value="trainer">{t('trainer') || 'Trainer'}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="permissions" className="m-0">
                <PermissionSettings
                  initialRole={formData.role}
                  initialMenuIds={formData.selectedMenus}
                  onChange={(data) => setFormData({ ...formData, role: data.role, selectedMenus: data.selectedMenus })}
                  disabled={createMutation.isPending}
                />
              </TabsContent>
            </div>
          </Tabs>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => { resetForm(); setIsCreateDialogOpen(false); }}>
              {t('cancel') || 'Cancel'}
            </Button>
            <Button onClick={handleCreateUser} disabled={createMutation.isPending}>
              {createMutation.isPending ? (t('creating') || 'Creating...') : (t('create') || 'Create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={(open) => { if (!open) { resetForm(); setSelectedUser(null); } setIsEditDialogOpen(open); }}>
        <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{t('edit_user') || 'Edit User'}</DialogTitle>
            <DialogDescription>
              {t('edit_user_desc') || 'Update user information and permissions'}
            </DialogDescription>
          </DialogHeader>
          <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="flex-1 flex flex-col overflow-hidden">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="basic">{t('basic_info') || 'Basic Information'}</TabsTrigger>
              <TabsTrigger value="permissions">{t('permissions') || 'Permissions'}</TabsTrigger>
            </TabsList>
            <div className="flex-1 overflow-y-auto mt-4">
              <TabsContent value="basic" className="space-y-4 m-0">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-username">{t('username') || 'Username'}</Label>
                    <Input id="edit-username" value={formData.username} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-name">{t('full_name') || 'Full Name'}</Label>
                    <Input
                      id="edit-name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-email">{t('email') || 'Email'}</Label>
                    <Input
                      id="edit-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-role">{t('role') || 'Role'}</Label>
                    <Select
                      value={formData.role}
                      onValueChange={(value) => setFormData({ ...formData, role: value as any })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">{t('admin') || 'Admin'}</SelectItem>
                        <SelectItem value="manager">{t('manager') || 'Manager'}</SelectItem>
                        <SelectItem value="receptionist">{t('receptionist') || 'Receptionist'}</SelectItem>
                        <SelectItem value="trainer">{t('trainer') || 'Trainer'}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2 col-span-2">
                    <Checkbox
                      id="edit-active"
                      checked={selectedUser?.is_active}
                      onCheckedChange={(checked: boolean) => {
                        if (selectedUser) {
                          setSelectedUser({ ...selectedUser, is_active: checked });
                        }
                      }}
                    />
                    <Label htmlFor="edit-active" className="cursor-pointer">{t('active') || 'Active'}</Label>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="permissions" className="m-0">
                <PermissionSettings
                  userId={selectedUser?.id}
                  initialRole={formData.role}
                  initialMenuIds={formData.selectedMenus}
                  onChange={(data) => setFormData({ ...formData, role: data.role, selectedMenus: data.selectedMenus })}
                  disabled={updateMutation.isPending}
                />
              </TabsContent>
            </div>
          </Tabs>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => { resetForm(); setSelectedUser(null); setIsEditDialogOpen(false); }}>
              {t('cancel') || 'Cancel'}
            </Button>
            <Button onClick={handleUpdateUser} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? (t('updating') || 'Updating...') : (t('save') || 'Save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('delete_user') || 'Delete User'}</DialogTitle>
            <DialogDescription>
              {t('delete_user_confirm', { name: selectedUser?.name || 'this user' }) || 'Are you sure you want to delete this user? This action cannot be undone.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              {t('cancel') || 'Cancel'}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedUser) {
                  deleteMutation.mutate(selectedUser.id);
                }
              }}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (t('deleting') || 'Deleting...') : (t('delete') || 'Delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
