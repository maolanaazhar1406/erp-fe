import { useEffect, useState } from 'react';
import { Box, CircularProgress, LinearProgress, Skeleton, Stack, Table, TableBody, TableCell, TableContainer, TableRow } from '@mui/material';
import { subscribe } from '../api/loading';

export function useDelayed(active, delay = 200) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!active) {
      setShow(false);
      return;
    }
    const t = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(t);
  }, [active, delay]);
  return show;
}

export function TopProgress() {
  const [pending, setPending] = useState(0);
  useEffect(() => subscribe(setPending), []);
  const show = useDelayed(pending > 0, 120);
  if (!show) return null;
  return (
    <Box sx={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 2000 }}>
      <LinearProgress />
    </Box>
  );
}

export function Spinner({ size = 18 }) {
  return <CircularProgress size={size} thickness={4} />;
}

export function SkeletonTable({ rows = 6, cols = 5 }) {
  return (
    <TableContainer>
      <Table>
        <TableBody>
          {Array.from({ length: rows }).map((_, r) => (
            <TableRow key={r}>
              {Array.from({ length: cols }).map((__, c) => (
                <TableCell key={c}>
                  <Skeleton variant="rounded" height={16} width={`${55 + ((r + c) % 3) * 15}%`} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function SkeletonLines() {
  return (
    <Stack spacing={1.5}>
      {[70, 90, 60, 80, 50].map((w, i) => (
        <Skeleton key={i} variant="rounded" height={16} width={`${w}%`} />
      ))}
    </Stack>
  );
}
