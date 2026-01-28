'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/contexts';
import { menuService } from '@/services';
import type { MenuItem, MenuTreeItem, PermissionFormData } from '@/types/rbac';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Loader2, LayoutDashboard, Users, CreditCard, Dumbbell, UserCog, Package, BarChart3, Settings, Shield, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/helpers';

interface PermissionSettingsProps {
  userId?: number;
  initialRole: 'admin' | 'receptionist' | 'trainer' | 'manager';
  initialMenuIds?: string[];
  onChange: (data: PermissionFormData) => void;
  disabled?: boolean;
}

// Icon mapping for menus
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  members: Users,
  memberships: CreditCard,
  payments: CreditCard,
  sessions: Dumbbell,
  'pt-sessions': Dumbbell,
  trainers: UserCog,
  packages: Package,
  reports: BarChart3,
  settings: Settings,
  users: Shield,
};

export function PermissionSettings({
  userId,
  initialRole,
  initialMenuIds = [],
  onChange,
  disabled = false,
}: PermissionSettingsProps) {
  const { t } = useLanguage();
  const [role, setRole] = React.useState<typeof initialRole>(initialRole);
  const [selectedMenus, setSelectedMenus] = React.useState<Set<string>>(new Set(initialMenuIds));
  const [expandedMenus, setExpandedMenus] = React.useState<Set<string>>(new Set<string>());
  const [isApplyingTemplate, setIsApplyingTemplate] = React.useState(false);

  // Fetch all menus
  const { data: menus = [], isLoading: isLoadingMenus } = useQuery({
    queryKey: ['menus'],
    queryFn: () => menuService.getMenuTree(),
  });

  // Fetch role template when role changes
  const { data: roleTemplate, isLoading: isLoadingTemplate } = useQuery({
    queryKey: ['role-template', role],
    queryFn: () => menuService.getRoleTemplate(role),
    enabled: !!role,
  });

  // Apply role template
  const handleApplyTemplate = async () => {
    if (!roleTemplate) return;
    setIsApplyingTemplate(true);
    try {
      const templateMenus = new Set(roleTemplate.menuIds);
      setSelectedMenus(templateMenus);
      onChange({ role, selectedMenus: Array.from(templateMenus) });
    } finally {
      setIsApplyingTemplate(false);
    }
  };

  // Toggle menu selection
  const toggleMenu = (menuId: string, checked: boolean | string) => {
    const newSelected = new Set(selectedMenus);
    if (checked === true || checked === 'on') {
      newSelected.add(menuId);
    } else {
      newSelected.delete(menuId);
    }
    setSelectedMenus(newSelected);
    onChange({ role, selectedMenus: Array.from(newSelected) });
  };

  // Toggle submenu expansion
  const toggleExpand = (menuId: string) => {
    const newExpanded = new Set(expandedMenus);
    if (newExpanded.has(menuId)) {
      newExpanded.delete(menuId);
    } else {
      newExpanded.add(menuId);
    }
    setExpandedMenus(newExpanded);
  };

  // Check if a menu is selected
  const isMenuSelected = (menuId: string) => selectedMenus.has(menuId);

  // Check if all children are selected (for indeterminate state)
  const areAllChildrenSelected = (menu: MenuItem): boolean | null => {
    if (!menu.children || menu.children.length === 0) {
      return isMenuSelected(menu.id);
    }
    const allSelected = menu.children.every((child) => areAllChildrenSelected(child) === true);
    const someSelected = menu.children.some((child) =>
      areAllChildrenSelected(child) === true || areAllChildrenSelected(child) === null
    );
    if (allSelected) return true;
    if (someSelected) return null;
    return false;
  };

  // Toggle menu and all its children
  const toggleMenuWithChildren = (menu: MenuItem, checked: boolean | string) => {
    const newSelected = new Set(selectedMenus);
    const isChecked = checked === true || checked === 'on';

    const toggleRecursive = (item: MenuItem) => {
      if (isChecked) {
        newSelected.add(item.id);
      } else {
        newSelected.delete(item.id);
      }
      item.children?.forEach((child) => toggleRecursive(child));
    };

    toggleRecursive(menu);
    setSelectedMenus(newSelected);
    onChange({ role, selectedMenus: Array.from(newSelected) });
  };

  // Render menu item
  const renderMenuItem = (menu: MenuItem, level: number = 0) => {
    const Icon = iconMap[menu.icon || ''] || LayoutDashboard;
    const hasChildren = menu.children && menu.children.length > 0;
    const isExpanded = expandedMenus.has(menu.id);
    const checkedState = areAllChildrenSelected(menu);

    return (
      <div key={menu.id} className={cn('space-y-1', level > 0 && 'ml-6')}>
        <div className="flex items-center gap-2 p-2 hover:bg-muted/50 rounded-lg transition-colors">
          {hasChildren && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => toggleExpand(menu.id)}
              disabled={disabled}
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          )}
          <Checkbox
            id={`menu-${menu.id}`}
            checked={checkedState === true}
            onCheckedChange={(checked) =>
              hasChildren
                ? toggleMenuWithChildren(menu, checked === true)
                : toggleMenu(menu.id, checked === true)
            }
            disabled={disabled}
            className={cn(!hasChildren && 'ml-6')}
          />
          <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
          <Label
            htmlFor={`menu-${menu.id}`}
            className="flex-1 text-sm font-normal cursor-pointer select-none"
          >
            {menu.name}
          </Label>
        </div>
        {hasChildren && isExpanded && (
          <div className="space-y-1">
            {menu.children!.map((child) => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (isLoadingMenus) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('permission_settings') || 'Permission Settings'}</CardTitle>
        <CardDescription>
          {t('permission_settings_desc') ||
            'Configure user access to system menus. Apply role templates or customize permissions.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Role Selection */}
        <div className="space-y-2">
          <Label htmlFor="role">{t('role') || 'Role'}</Label>
          <div className="flex gap-2">
            <Select value={role} onValueChange={(value: any) => setRole(value)} disabled={disabled}>
              <SelectTrigger id="role" className="flex-1">
                <SelectValue placeholder={t('select_role') || 'Select role'} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">{t('admin') || 'Admin'}</SelectItem>
                <SelectItem value="manager">{t('manager') || 'Manager'}</SelectItem>
                <SelectItem value="receptionist">{t('receptionist') || 'Receptionist'}</SelectItem>
                <SelectItem value="trainer">{t('trainer') || 'Trainer'}</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={handleApplyTemplate}
              disabled={disabled || isLoadingTemplate || isApplyingTemplate}
            >
              {isApplyingTemplate ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t('apply_template') || 'Apply Template'
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t('apply_template_desc') ||
              'Apply the role template to automatically check all menus for this role.'}
          </p>
        </div>

        {/* Menu Tree */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>{t('menu_permissions') || 'Menu Permissions'}</Label>
            <span className="text-xs text-muted-foreground">
              {selectedMenus.size} {t('selected') || 'selected'}
            </span>
          </div>
          <div className="border rounded-lg p-4 max-h-96 overflow-y-auto space-y-1">
            {menus.map((menu) => renderMenuItem(menu))}
          </div>
        </div>

        {/* Info */}
        <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
          <p>
            <strong>{t('permission_note') || 'Note'}:</strong>{' '}
            {t('permission_note_desc') ||
              'User will have access to all selected menus. Role templates provide default permissions, but you can customize them by checking/unchecking individual menus.'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
