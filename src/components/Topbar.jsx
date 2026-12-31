import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar, Box, Breadcrumbs, Divider, IconButton, InputAdornment, List, ListItemButton,
  ListItemIcon, ListItemText, Menu, MenuItem, OutlinedInput, Paper, Stack, Toolbar, Tooltip, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  MenuFoldOutlined, MenuUnfoldOutlined, SearchOutlined, SunOutlined, MoonOutlined,
  UserOutlined, SettingOutlined, LogoutOutlined, DownOutlined, BankOutlined, CheckOutlined,
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { usePrefs } from '../context/PrefsContext';
import { useToast } from '../context/FeedbackContext';
import { errMsg } from '../api/client';
import { resources, menu, customMenu, permFor } from '../config/resources';
import Avatar from './Avatar';

const SEARCH_ITEMS = [
  { label: 'Dashboard', to: '/', group: 'Menu' },
  ...menu.flatMap(g => g.items.map(k => ({
    label: resources[k].title, to: `/r/${k}`, group: g.group, perm: permFor(k, 'read'),
  }))),
  ...customMenu.map(it => ({
    label: it.label, to: it.to, group: it.group, perm: it.perm || null,
  })),
  { label: 'Laporan', to: '/reports', group: 'Menu', perm: 'reports:read' },
  { label: 'Audit log', to: '/audit', group: 'Menu', perm: 'audit:read' },
  { label: 'Profil saya', to: '/profile', group: 'Akun' },
  { label: 'Pengaturan', to: '/settings', group: 'Akun' },
];

function crumbOf(pathname) {
  if (pathname === '/') return 'Dashboard';
  if (pathname.startsWith('/r/')) return resources[pathname.split('/')[2]]?.title || 'Data';
  if (pathname.startsWith('/reports')) return 'Laporan';
  if (pathname.startsWith('/audit')) return 'Audit log';
  if (pathname === '/profile') return 'Profil';
  if (pathname === '/settings') return 'Pengaturan';
  const exact = customMenu.find(it => it.to === pathname);
  if (exact) return exact.label;
  if (pathname === '/ess') return 'ESS Saya';
  return '';
}

export default function Topbar({ drawerWidth, collapsed, isMobile, onToggleDrawer }) {
  const theme = useTheme();
  const { user, logout, can, switchCompany } = useAuth();
  const { dark, update } = usePrefs();
  const toast = useToast();
  const { pathname } = useLocation();
  const nav = useNavigate();

  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [userAnchor, setUserAnchor] = useState(null);
  const [companyOpen, setCompanyOpen] = useState(false);
  const [companyAnchor, setCompanyAnchor] = useState(null);
  const [switchingCompany, setSwitchingCompany] = useState(false);
  const searchWrapRef = useRef(null);
  const userRef = useRef(null);
  const inputRef = useRef(null);
  const companies = user?.companies?.length
    ? user.companies
    : (user?.company_id ? [{ id: user.company_id, code: user.company_code, name: user.company_name, role_name: user.role }] : []);

  const term = q.trim().toLowerCase();
  const results = term
    ? SEARCH_ITEMS
        .filter(it => !it.perm || can(it.perm))
        .filter(it => it.label.toLowerCase().includes(term) || it.group.toLowerCase().includes(term))
        .slice(0, 8)
    : [];

  useEffect(() => {
    const onDown = e => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) setSearchOpen(false);
    };
    const onKey = e => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setUserOpen(false);
        setCompanyOpen(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const go = to => {
    nav(to);
    setQ('');
    setSearchOpen(false);
  };

  const onSearchKey = e => {
    if (e.key === 'Enter' && results[0]) go(results[0].to);
  };

  const onLogout = () => {
    setUserOpen(false);
    logout();
    nav('/login');
  };

  const onSwitchCompany = async companyId => {
    setCompanyOpen(false);
    if (Number(companyId) === Number(user?.company_id) || switchingCompany) return;
    setSwitchingCompany(true);
    try {
      const company = await switchCompany(companyId);
      toast.success(`Beralih ke ${company?.name || 'perusahaan'}`, { title: 'Perusahaan aktif berubah' });
      nav('/');
    } catch (e) {
      toast.error(errMsg(e), { title: 'Gagal berpindah perusahaan' });
    } finally {
      setSwitchingCompany(false);
    }
  };

  const toggleTheme = () => update({ theme: dark ? 'light' : 'dark' });

  return (
    <AppBar
      position="fixed"
      color="inherit"
      sx={{
        zIndex: theme.zIndex.drawer + 1,
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        ml: isMobile ? 0 : `${drawerWidth}px`,
        width: isMobile ? '100%' : `calc(100% - ${drawerWidth}px)`,
        transition: theme.transitions.create(['width', 'margin'], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.shorter,
        }),
      }}
    >
      <Toolbar sx={{ minHeight: 60, px: { xs: 1.5, sm: 2.5 }, gap: 1.5 }}>
        <Tooltip title={collapsed || isMobile ? 'Buka menu' : 'Ciutkan menu'}>
          <IconButton
            onClick={onToggleDrawer}
            aria-label="Toggle navigasi"
            sx={{
              color: 'text.primary',
              bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.06) : theme.palette.grey[100],
              '&:hover': { bgcolor: theme.palette.action.hover },
            }}
          >
            {collapsed || isMobile ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </IconButton>
        </Tooltip>

        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ display: { xs: 'none', md: 'flex' }, flexShrink: 0, ml: 0.5 }}
        >
          <Typography variant="body2" color="text.secondary">
            Small ERP
          </Typography>
          <Typography variant="subtitle1" color="text.primary" sx={{ fontWeight: 600 }}>
            {crumbOf(pathname)}
          </Typography>
        </Breadcrumbs>

        <Box ref={searchWrapRef} sx={{ position: 'relative', ml: { xs: 0, sm: 2 }, flex: { xs: 1, sm: '0 1 280px' } }}>
          <OutlinedInput
            inputRef={inputRef}
            size="small"
            fullWidth
            placeholder="Cari menu..."
            value={q}
            onChange={e => { setQ(e.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={onSearchKey}
            startAdornment={
              <InputAdornment position="start" sx={{ color: 'text.secondary' }}>
                <SearchOutlined />
              </InputAdornment>
            }
            endAdornment={
              <Box
                component="kbd"
                sx={{
                  display: { xs: 'none', sm: 'inline-block' },
                  px: 0.75,
                  py: 0.2,
                  fontSize: '0.68rem',
                  fontFamily: 'inherit',
                  borderRadius: 1,
                  color: 'text.secondary',
                  bgcolor: 'action.hover',
                  border: '1px solid',
                  borderColor: 'divider',
                  whiteSpace: 'nowrap',
                }}
              >
                Ctrl K
              </Box>
            }
            sx={{ bgcolor: theme.palette.mode === 'dark' ? 'background.default' : 'grey.50' }}
          />
          {searchOpen && term && (
            <Paper
              sx={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                left: 0,
                right: 0,
                zIndex: theme.zIndex.modal,
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: theme.customShadows.z2,
                overflow: 'hidden',
              }}
            >
              {results.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
                  Menu "{q}" tidak ditemukan
                </Typography>
              ) : (
                <List dense disablePadding sx={{ py: 0.5 }}>
                  {results.map(it => (
                    <ListItemButton key={it.to} onClick={() => go(it.to)} sx={{ px: 1.5, py: 0.9 }}>
                      <ListItemText
                        primary={it.label}
                        primaryTypographyProps={{ variant: 'body1', fontWeight: 500 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {it.group}
                      </Typography>
                    </ListItemButton>
                  ))}
                </List>
              )}
            </Paper>
          )}
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        <Stack direction="row" alignItems="center" spacing={1}>
          {companies.length > 0 && (
            <>
              <Tooltip title="Perusahaan aktif">
                <Box
                  component="button"
                  type="button"
                  disabled={switchingCompany}
                  onClick={e => { setCompanyAnchor(e.currentTarget); setCompanyOpen(o => !o); }}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 0.75,
                    px: 1.1, py: 0.65, borderRadius: 1.5,
                    border: '1px solid', borderColor: 'divider',
                    bgcolor: companyOpen ? 'action.hover' : 'transparent',
                    color: 'text.primary', cursor: 'pointer', fontFamily: 'inherit',
                    maxWidth: { xs: 44, sm: 210 },
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <BankOutlined style={{ fontSize: 15, color: theme.palette.primary.main }} />
                  <Typography
                    variant="caption"
                    noWrap
                    sx={{ display: { xs: 'none', sm: 'block' }, fontWeight: 600 }}
                  >
                    {user?.company_name || user?.company_code || 'Perusahaan'}
                  </Typography>
                  <DownOutlined style={{ display: 'none', fontSize: 10 }} className="company-caret" />
                </Box>
              </Tooltip>
              <Menu
                anchorEl={companyAnchor}
                open={companyOpen}
                onClose={() => setCompanyOpen(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                PaperProps={{ sx: { mt: 1, minWidth: 280, border: '1px solid', borderColor: 'divider' } }}
              >
                <Typography variant="caption" color="text.secondary" sx={{ px: 2, py: 1, display: 'block', fontWeight: 600 }}>
                  Pilih perusahaan aktif
                </Typography>
                {companies.map(c => (
                  <MenuItem
                    key={c.id}
                    selected={Number(c.id) === Number(user?.company_id)}
                    onClick={() => onSwitchCompany(c.id)}
                  >
                    <ListItemIcon>
                      {Number(c.id) === Number(user?.company_id)
                        ? <CheckOutlined style={{ color: theme.palette.primary.main }} />
                        : <BankOutlined />}
                    </ListItemIcon>
                    <ListItemText
                      primary={c.name || c.code || `Perusahaan #${c.id}`}
                      secondary={`${c.code || ''}${c.role_name ? ` • ${c.role_name}` : ''}`}
                    />
                  </MenuItem>
                ))}
              </Menu>
            </>
          )}

          <Tooltip title={dark ? 'Mode terang' : 'Mode gelap'}>
            <IconButton
              onClick={toggleTheme}
              aria-label="Ganti tema"
              sx={{
                color: 'text.primary',
                bgcolor: theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.06) : theme.palette.grey[100],
              }}
            >
              {dark ? <SunOutlined /> : <MoonOutlined />}
            </IconButton>
          </Tooltip>

          <Box ref={userRef} sx={{ position: 'relative' }}>
            <Box
              component="button"
              type="button"
              onClick={(e) => { setUserAnchor(e.currentTarget); setUserOpen(o => !o); }}
              aria-expanded={userOpen}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                pl: 0.75,
                pr: 1.25,
                py: 0.5,
                border: '1px solid transparent',
                borderRadius: 1.5,
                bgcolor: userOpen ? 'action.hover' : 'transparent',
                color: 'text.primary',
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'background-color 0.15s ease',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <Avatar name={user?.username} size={32} />
              <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left', lineHeight: 1.2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.2 }}>
                  {user?.username}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                  {user?.role}
                </Typography>
              </Box>
              <DownOutlined style={{ fontSize: 11, opacity: 0.7 }} />
            </Box>

            <Menu
              anchorEl={userAnchor}
              open={userOpen}
              onClose={() => setUserOpen(false)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              PaperProps={{
                sx: {
                  mt: 1,
                  width: 240,
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: theme.customShadows.z2,
                },
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ px: 2, py: 1.5 }}>
                <Avatar name={user?.username} size={40} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle1" noWrap>{user?.username}</Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>{user?.role}</Typography>
                </Box>
              </Stack>
              <Divider />
              <MenuItem component={Link} to="/profile" onClick={() => setUserOpen(false)}>
                <ListItemIcon><UserOutlined /></ListItemIcon>
                <ListItemText primary="Profil saya" />
              </MenuItem>
              <MenuItem component={Link} to="/settings" onClick={() => setUserOpen(false)}>
                <ListItemIcon><SettingOutlined /></ListItemIcon>
                <ListItemText primary="Pengaturan" />
              </MenuItem>
              <Divider />
              <MenuItem onClick={onLogout} sx={{ color: 'error.main' }}>
                <ListItemIcon sx={{ color: 'error.main' }}><LogoutOutlined /></ListItemIcon>
                <ListItemText primary="Keluar" />
              </MenuItem>
            </Menu>
          </Box>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
