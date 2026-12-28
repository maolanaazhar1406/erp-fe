import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar, Box, Breadcrumbs, Divider, IconButton, InputAdornment, List, ListItemButton,
  ListItemIcon, ListItemText, OutlinedInput, Paper, Popper, Stack, Toolbar, Tooltip, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  MenuFoldOutlined, MenuUnfoldOutlined, SearchOutlined, SunOutlined, MoonOutlined,
  UserOutlined, SettingOutlined, LogoutOutlined, DownOutlined,
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { usePrefs } from '../context/PrefsContext';
import { resources, menu, permFor } from '../config/resources';
import Avatar from './Avatar';

const SEARCH_ITEMS = [
  { label: 'Dashboard', to: '/', group: 'Menu' },
  ...menu.flatMap(g => g.items.map(k => ({
    label: resources[k].title, to: `/r/${k}`, group: g.group, perm: permFor(k, 'read'),
  }))),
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
  return '';
}

export default function Topbar({ drawerWidth, collapsed, isMobile, onToggleDrawer }) {
  const theme = useTheme();
  const { user, logout, can } = useAuth();
  const { dark, update } = usePrefs();
  const { pathname } = useLocation();
  const nav = useNavigate();

  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const searchWrapRef = useRef(null);
  const userRef = useRef(null);
  const inputRef = useRef(null);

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
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
    };
    const onKey = e => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setUserOpen(false);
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
              onClick={() => setUserOpen(o => !o)}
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

            <Popper
              open={userOpen}
              anchorEl={userRef.current}
              placement="bottom-end"
              sx={{ zIndex: theme.zIndex.modal, pt: 1 }}
            >
              <Paper
                sx={{
                  width: 240,
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: theme.customShadows.z2,
                  overflow: 'hidden',
                }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 2 }}>
                  <Avatar name={user?.username} size={40} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle1" noWrap>{user?.username}</Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>{user?.role}</Typography>
                  </Box>
                </Stack>
                <Divider />
                <List dense sx={{ p: 0.75 }}>
                  <ListItemButton component={Link} to="/profile" onClick={() => setUserOpen(false)}>
                    <ListItemIcon><UserOutlined /></ListItemIcon>
                    <ListItemText primary="Profil saya" />
                  </ListItemButton>
                  <ListItemButton component={Link} to="/settings" onClick={() => setUserOpen(false)}>
                    <ListItemIcon><SettingOutlined /></ListItemIcon>
                    <ListItemText primary="Pengaturan" />
                  </ListItemButton>
                </List>
                <Divider />
                <List dense sx={{ p: 0.75 }}>
                  <ListItemButton onClick={onLogout} sx={{ color: 'error.main' }}>
                    <ListItemIcon sx={{ color: 'error.main' }}><LogoutOutlined /></ListItemIcon>
                    <ListItemText primary="Keluar" />
                  </ListItemButton>
                </List>
              </Paper>
            </Popper>
          </Box>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
