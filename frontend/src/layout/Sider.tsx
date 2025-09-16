// src/components/layout/SiderComponent.tsx
import React, { useState, useEffect } from 'react';
import { Layout, Menu } from 'antd';
import type { MenuProps } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import * as Icons from '@ant-design/icons';
import useAuthStore from '@/stores/useAuthStore';
import { Menu as MenuType } from '@/types/menu';

const { Sider } = Layout;

// Fallback icons for specific paths to ensure they always appear.
const iconFallbacks: Record<string, React.ComponentType> = {
  '/system': Icons.SettingOutlined,
  '/system/menu': Icons.MenuOutlined,
  '/system/user': Icons.UserOutlined,
  '/system/role': Icons.AppstoreOutlined,
  '/system/admin': Icons.CrownOutlined,
};

// Robust helper to get Ant Design icons, using fallbacks.
const getIcon = (name?: string, path?: string) => {
  if (name) {
    const IconComponent = (Icons as Record<string, React.ComponentType>)[name];
    if (IconComponent) return React.createElement(IconComponent);
  }
  if (path && iconFallbacks[path]) {
    const FallbackIcon = iconFallbacks[path];
    return React.createElement(FallbackIcon);
  }
  return null;
};

// Recursive helper to build menu items from backend data.
const buildMenuItems = (menus: MenuType[]): MenuProps['items'] => {
  if (!menus) return [];
  return menus
    .filter((menu) => menu.isActive)
    .sort((a, b) => a.sort - b.sort)
    .map((menu) => ({
      key: menu.path || String(menu.id),
      icon: getIcon(menu.icon, menu.path),
      label:
        menu.children && menu.children.length > 0
          ? <span style={{ fontWeight: 500 }}> {menu.name} </span>
          : <Link to={menu.path || ''}>{menu.name}</Link>,
      children:
        menu.children && menu.children.length > 0
          ? buildMenuItems(menu.children)
          : undefined,
    }));
};

// Helpers to work with Menu item shapes
const getKey = (item: NonNullable<MenuProps['items']>[number]) =>
  (item && typeof item === 'object' && 'key' in item ? String(item.key) : '');

const ensureChildren = (item: { children?: MenuProps['items'] }) => {
  if (!item.children) item.children = [];
  return item;
};

const dedupeByKey = (items: MenuProps['items']) => {
  const seen = new Set<string>();
  const out: NonNullable<MenuProps['items']> = [];
  if (!items) return out;
  for (const it of items) {
    const k = getKey(it);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(it);
  }
  return out;
};

const makeLeaf = (key: string, text: string) => ({
  key,
  label: <Link to={key}>{text}</Link>,
  icon: getIcon(undefined, key),
});

const SiderComponent: React.FC = () => {
  const location = useLocation();
  const { userMenus, isTheAdmin } = useAuthStore();
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  useEffect(() => {
    const pathSnippets = location.pathname.split('/').filter((i) => i);
    const keys = pathSnippets.map((_, index) => `/${pathSnippets.slice(0, index + 1).join('/')}`);
    setOpenKeys(keys);
  }, [location.pathname]);

  const onOpenChange: MenuProps['onOpenChange'] = (keys) => setOpenKeys(keys as string[]);

  // 1) Build all menu items dynamically from the user's permissions.
  const allMenuItems = (buildMenuItems(userMenus) || []) as NonNullable<MenuProps['items']>;

  // 2) Separate system-related items from all other menu items.
  const systemRelatedItems = allMenuItems.filter((item) => getKey(item).startsWith('/system'));
  const otherItems = allMenuItems.filter((item) => !getKey(item).startsWith('/system'));

  let finalSystemMenu: MenuProps['items'] = [];

  // 3) Intelligently construct the system menu.
  if (systemRelatedItems.length > 0) {
    // Parent (if present) and "loose" children (/system/* at top level)
    const existingSystemParent = systemRelatedItems.find((it) => getKey(it) === '/system');
    const looseChildren = systemRelatedItems.filter((it) => getKey(it) !== '/system');

    if (existingSystemParent) {
      // Use the parent, but MERGE any loose /system/* siblings into its children (dedup by key)
      const parent = ensureChildren(existingSystemParent);
      const mergedChildren = dedupeByKey([...(parent.children || []), ...looseChildren]);
      parent.children = mergedChildren;

      // FORCE parent label to span (white) — avoids <Link> blue when backend sent leaf /system
      parent.label = (
        <span style={{ fontWeight: 500 }}>
          Gestão do Sistema
        </span>
      );

      // Also ensure the icon fallback is set in case backend omitted it
      parent.icon = parent.icon ?? getIcon(undefined, '/system');

      finalSystemMenu = [parent];
    } else {
      // No parent -> create '/system' and place all system items as children
      finalSystemMenu = [
        {
          key: '/system',
          label: <span style={{ fontWeight: 500 }}>Gestão do Sistema</span>,
          icon: getIcon(undefined, '/system'),
          children: dedupeByKey(looseChildren),
        },
      ];
    }
  }

  // 4) Superadmin augmentation:
  if (isTheAdmin) {
    const systemMenu = finalSystemMenu.find((item) => getKey(item) === '/system');
    if (systemMenu) {
      const ensuredMenu = ensureChildren(systemMenu as { children?: MenuProps['items'] });
      const has = (k: string) => (ensuredMenu.children || []).some((c) => getKey(c) === k);

      if (!has('/system/admin')) {
        ensuredMenu.children.unshift(makeLeaf('/system/admin', 'Gestão de Administradores'));
      }

      const base = [
        ['/system/user', 'Gestão de Utilizadores'],
        ['/system/role', 'Gestão de Papéis'],
        ['/system/menu', 'Gestão de Menus'],
      ] as const;

      for (const [k, txt] of base) {
        if (!has(k)) systemMenu.children.push(makeLeaf(k, txt));
      }
    } else {
      // If no system items came from backend, create full block for superadmin
      finalSystemMenu = [
        {
          key: '/system',
          label: <span style={{ fontWeight: 500 }}>Gestão do Sistema</span>,
          icon: getIcon(undefined, '/system'),
          children: [
            makeLeaf('/system/admin', 'Gestão de Administradores'),
            makeLeaf('/system/user', 'Gestão de Utilizadores'),
            makeLeaf('/system/role', 'Gestão de Papéis'),
            makeLeaf('/system/menu', 'Gestão de Menus'),
          ],
        },
      ];
    }
  } else {
    // Non-superadmin admins keep exactly what backend allows (already handled above).
    // If you need to hide System for non-admin users despite backend data, you can conditionally clear here using isAdmin.
    // Example:
    // if (typeof isAdmin !== 'undefined' && !isAdmin) finalSystemMenu = [];
  }

  // 5) Assemble the final list of all menu items to be rendered.
  const menuItems: MenuProps['items'] = [
    {
      key: '/dashboard',
      icon: <Icons.DashboardOutlined />,
      label: <Link to="/dashboard">Painel de Controlo</Link>,
    },
    {
      key: '/community',
      icon: <Icons.TeamOutlined />,
      label: <Link to="/community">Comunidade</Link>,
    },
    ...(otherItems.length > 0 ? [{ type: 'divider' as const }, ...otherItems] : []),
    ...(finalSystemMenu.length > 0 ? [{ type: 'divider' as const }, ...finalSystemMenu] : []),
  ];

  return (
    <Sider
      width={240}
      theme="dark"
      breakpoint="lg"
      collapsedWidth="0"
      style={{ flex: '0 0 auto', width: 'auto' }}
    >
      <div
        style={{
          height: '32px',
          margin: '16px',
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '6px',
          color: 'white',
          textAlign: 'center',
          lineHeight: '32px',
          fontWeight: 'bold',
        }}
      >
        Portal de Gestão
      </div>
      <Menu
        theme="dark"
        mode="inline"
        items={menuItems}
        selectedKeys={[location.pathname]}
        openKeys={openKeys}
        onOpenChange={onOpenChange}
      />
    </Sider>
  );
};

export default SiderComponent;
