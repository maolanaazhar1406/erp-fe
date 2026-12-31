import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Box, Collapse, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Stack, Tooltip, Typography, useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  DashboardOutlined, DownOutlined, BarChartOutlined, TeamOutlined, DatabaseOutlined,
  ShoppingOutlined, ShopOutlined, ShoppingCartOutlined, BankOutlined, UserOutlined,
  SafetyCertificateOutlined, AppstoreOutlined, TagsOutlined, ColumnWidthOutlined,
  SolutionOutlined, CarOutlined, FileTextOutlined, CarryOutOutlined, SwapOutlined,
  SlidersOutlined, BookOutlined, AuditOutlined, CreditCardOutlined, AccountBookOutlined,
  WalletOutlined, HistoryOutlined, ReconciliationOutlined, HomeOutlined, PercentageOutlined,
  RollbackOutlined, IdcardOutlined, ApartmentOutlined, EnvironmentOutlined, ClockCircleOutlined,
  CalendarOutlined, DollarOutlined, SolutionOutlined as SolutionIcon, BankOutlined as BankIcon,
  ProfileOutlined, FieldTimeOutlined,
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { resources, menu, customMenu, permFor, ROLE_SIDEBAR, ROLE_SIDEBAR_STORAGE_KEY } from '../config/resources';
import Avatar from './Avatar';
import Logo from './Logo';
import Topbar from './Topbar';

export const DRAWER_WIDTH = 260;
export const MINI_DRAWER_WIDTH = 64;

const GROUP_ICONS = {
  Pengguna: TeamOutlined,
  'Master Data': DatabaseOutlined,
  Pengadaan: ShoppingOutlined,
  Inventori: ShopOutlined,
  Penjualan: ShoppingCartOutlined,
  Keuangan: BankOutlined,
  HRIS: IdcardOutlined,
  Penggajian: DollarOutlined,
};

const CUSTOM_GROUP_ICONS = {
  'Employee Self-Service': SolutionIcon,
  'Operasional HR': ApartmentOutlined,
};

const CUSTOM_ITEM_ICONS = {
  ess: ProfileOutlined,
  'hr-attendance': FieldTimeOutlined,
  'hr-leave': CalendarOutlined,
  'hr-payroll': DollarOutlined,
  companies: BankIcon,
};

const ITEM_ICONS = {
  users: UserOutlined,
  roles: SafetyCertificateOutlined,
  products: AppstoreOutlined,
  'product-categories': TagsOutlined,
  units: ColumnWidthOutlined,
  customers: SolutionOutlined,
  suppliers: CarOutlined,
  'purchase-orders': FileTextOutlined,
  'goods-receipts': CarryOutOutlined,
  'purchase-returns': RollbackOutlined,
  warehouses: HomeOutlined,
  inventory: ShopOutlined,
  'stock-movements': SwapOutlined,
  'stock-adjustments': SlidersOutlined,
  'sales-orders': ShoppingCartOutlined,
  'sales-returns': RollbackOutlined,
  accounts: BookOutlined,
  taxes: PercentageOutlined,
  'journal-entries': ReconciliationOutlined,
  payments: CreditCardOutlined,
  'return-refunds': RollbackOutlined,
  'accounts-payable': AccountBookOutlined,
  'accounts-receivable': WalletOutlined,
  'opening-balance': AuditOutlined,
  'hr-workers': IdcardOutlined,
  'hr-departments': ApartmentOutlined,
  'hr-jobs': SolutionOutlined,
  'hr-locations': EnvironmentOutlined,
  'hr-shifts': ClockCircleOutlined,
  'hr-leave-types': CalendarOutlined,
  'hr-pay-components': DollarOutlined,
  'hr-compensations': WalletOutlined,
  'hr-payslips': FileTextOutlined,
};

const SIDEBAR_KEY = 'erp_sidebar_collapsed';
const GROUPS_KEY = 'erp_sidebar_groups';

export default function Layout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, can } = useAuth();
  const { pathname } = useLocation();

  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_KEY) === '1');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(GROUPS_KEY)) || {};
    } catch {
      return {};
    }
  });

  const activeGroup = menu.find(g => g.items.some(k => pathname.startsWith(`/r/${k}`)))?.group;
  const mini = !isMobile && collapsed;
  const currentWidth = mini ? MINI_DRAWER_WIDTH : DRAWER_WIDTH;

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0');
  }, [collapsed]);

  useEffect(() => {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(openGroups));
  }, [openGroups]);

  useEffect(() => {
    // Buka hanya grup aktif; grup lain ditutup agar sidebar tidak terus terbuka.
    setOpenGroups(activeGroup ? { [activeGroup]: true } : {});
  }, [activeGroup]);

  useEffect(() => {
    if (isMobile) setMobileOpen(false);
  }, [pathname, isMobile]);

  const isOpen = group => openGroups[group] ?? group === activeGroup;
  const toggleGroup = group => {
    const nextOpen = !isOpen(group);
    setOpenGroups(nextOpen ? { [group]: true } : {});
  };

  let roleSidebar = ROLE_SIDEBAR;
  try {
    const raw = localStorage.getItem(ROLE_SIDEBAR_STORAGE_KEY);
    const extra = raw ? JSON.parse(raw) : null;
    if (extra && typeof extra === 'object' && !Array.isArray(extra)) {
      roleSidebar = { ...ROLE_SIDEBAR, ...extra };
    }
  } catch {
    roleSidebar = ROLE_SIDEBAR;
  }
  const roleMenu = roleSidebar[user?.role];
  const visibleMenu = menu
    .map(g => {
      const allowed = roleMenu ? roleMenu.groups[g.group] : null;
      const items = g.items.filter(k => {
        if (roleMenu && !allowed) return false; // grup tidak ada di config role
        if (allowed === '*') return can(permFor(k, 'read')); // semua item di grup
        if (Array.isArray(allowed) && !allowed.includes(k)) return false;
        return can(permFor(k, 'read'));
      });
      return { ...g, items };
    })
    .filter(g => g.items.length > 0);
  const canReports = roleMenu ? (roleMenu.reports && can('reports:read')) : can('reports:read');
  const canAudit = roleMenu ? (roleMenu.audit && can('audit:read')) : can('audit:read');

  const visibleCustom = customMenu.filter(it => it.always || (it.perm && can(it.perm)));
  const customGroups = [...new Set(visibleCustom.map(it => it.group))];

  const handleToggleDrawer = () => {
    if (isMobile) setMobileOpen(o => !o);
    else setCollapsed(c => !c);
  };

  const navItemSx = selected => ({
    minHeight: 38,
    px: mini ? 1.5 : 2,
    py: 0.75,
    mx: mini ? 0.75 : 1,
    mb: 0.25,
    borderRadius: 1,
    justifyContent: mini ? 'center' : 'flex-start',
    color: selected ? 'primary.main' : 'text.primary',
    bgcolor: selected ? 'primary.lighter' : 'transparent',
    borderRight: selected && !mini ? '2px solid' : 'none',
    borderColor: 'primary.main',
    '&:hover': {
      bgcolor: selected ? 'primary.lighter' : 'action.hover',
    },
    '& .MuiListItemIcon-root': {
      color: selected ? 'primary.main' : 'text.secondary',
      minWidth: mini ? 0 : 30,
      fontSize: 16,
      justifyContent: 'center',
    },
  });

  const renderNavLink = (to, label, IconComp, end = false) => {
    const isActive = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
    const item = (
      <ListItemButton
        key={to}
        component={NavLink}
        to={to}
        end={end}
        selected={isActive}
        sx={navItemSx(isActive)}
      >
        <ListItemIcon><IconComp /></ListItemIcon>
        {!mini && (
          <ListItemText
            primary={label}
            primaryTypographyProps={{
              variant: 'body1',
              fontWeight: isActive ? 600 : 400,
              noWrap: true,
            }}
          />
        )}
      </ListItemButton>
    );
    return mini ? (
      <Tooltip key={to} title={label} placement="right">
        {item}
      </Tooltip>
    ) : item;
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box
        sx={{
          height: 60,
          display: 'flex',
          alignItems: 'center',
          justifyContent: mini ? 'center' : 'flex-start',
          px: mini ? 0 : 2.5,
          flexShrink: 0,
        }}
      >
        <Box component={NavLink} to="/" sx={{ textDecoration: 'none', color: 'inherit' }}>
          <Logo collapsed={mini} />
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          py: 1,
        }}
      >
        <List component="nav" disablePadding>
          {!mini && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ px: 2.5, py: 0.75, display: 'block', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}
            >
              Navigasi
            </Typography>
          )}
          {renderNavLink('/', 'Dashboard', DashboardOutlined, true)}

          {visibleMenu.map(g => {
            const GroupIcon = GROUP_ICONS[g.group] || DatabaseOutlined;
            const open = isOpen(g.group);
            return (
              <Box key={g.group} sx={{ mt: 0.75 }}>
                {!mini ? (
                  <ListItemButton
                    onClick={() => toggleGroup(g.group)}
                    sx={{
                      mx: 1,
                      px: 1.5,
                      py: 0.65,
                      borderRadius: 1,
                      color: activeGroup === g.group ? 'primary.main' : 'text.secondary',
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 28, fontSize: 15, color: 'inherit' }}>
                      <GroupIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary={g.group}
                      primaryTypographyProps={{
                        variant: 'caption',
                        fontWeight: 600,
                        sx: { textTransform: 'uppercase', letterSpacing: '0.04em' },
                      }}
                    />
                    <DownOutlined
                      style={{
                        fontSize: 10,
                        transition: 'transform 0.2s ease',
                        transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                      }}
                    />
                  </ListItemButton>
                ) : (
                  <Divider sx={{ my: 0.75, mx: 1.25 }} />
                )}

                <Collapse in={open || mini} timeout="auto" unmountOnExit={false}>
                  <List disablePadding sx={{ mt: 0.25 }}>
                    {g.items.map(k => {
                      const Icon = ITEM_ICONS[k] || AppstoreOutlined;
                      return renderNavLink(`/r/${k}`, resources[k].title, Icon);
                    })}
                  </List>
                </Collapse>
              </Box>
            );
          })}

          {customGroups.map(group => {
            const GroupIcon = CUSTOM_GROUP_ICONS[group] || DatabaseOutlined;
            return (
              <Box key={group} sx={{ mt: 0.75 }}>
                {!mini ? (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ px: 2.5, py: 0.75, display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}
                  >
                    <GroupIcon style={{ fontSize: 14 }} /> {group}
                  </Typography>
                ) : (
                  <Divider sx={{ my: 0.75, mx: 1.25 }} />
                )}
                {visibleCustom.filter(it => it.group === group).map(it => {
                  const Icon = CUSTOM_ITEM_ICONS[it.key] || AppstoreOutlined;
                  return renderNavLink(it.to, it.label, Icon);
                })}
              </Box>
            );
          })}

          {(canReports || canAudit) && (
            <Box sx={{ mt: 1 }}>
              {!mini ? (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ px: 2.5, py: 0.75, display: 'block', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}
                >
                  Analitik & Sistem
                </Typography>
              ) : (
                <Divider sx={{ my: 0.75, mx: 1.25 }} />
              )}
              {canReports && renderNavLink('/reports', 'Laporan', BarChartOutlined)}
              {canAudit && renderNavLink('/audit', 'Audit log', HistoryOutlined)}
            </Box>
          )}
        </List>
      </Box>

      <Divider />
      <Box sx={{ p: mini ? 1 : 1.5, flexShrink: 0 }}>
        <Tooltip title={mini ? `${user?.username} (${user?.role})` : ''} placement="right">
          <ListItemButton
            component={NavLink}
            to="/profile"
            sx={{
              borderRadius: 1.5,
              px: mini ? 0 : 1.25,
              py: 0.9,
              justifyContent: mini ? 'center' : 'flex-start',
              bgcolor: 'action.hover',
            }}
          >
            <Avatar name={user?.username} size={32} />
            {!mini && (
              <Stack spacing={0} sx={{ ml: 1.25, minWidth: 0 }}>
                <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {user?.username}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap>
                  {user?.role}
                </Typography>
              </Stack>
            )}
          </ListItemButton>
        </Tooltip>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Topbar
        drawerWidth={currentWidth}
        collapsed={collapsed}
        isMobile={isMobile}
        onToggleDrawer={handleToggleDrawer}
      />

      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
              borderRight: '1px solid',
              borderColor: 'divider',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: currentWidth,
            flexShrink: 0,
            transition: theme.transitions.create('width', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.shorter,
            }),
            '& .MuiDrawer-paper': {
              width: currentWidth,
              boxSizing: 'border-box',
              borderRight: '1px solid',
              borderColor: 'divider',
              transition: theme.transitions.create('width', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.shorter,
              }),
              overflowX: 'hidden',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          pt: '80px',
          pb: 3,
          px: { xs: 2, sm: 2.5, md: 3 },
          display: 'flex',
          flexDirection: 'column',
          gap: 2.5,
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
