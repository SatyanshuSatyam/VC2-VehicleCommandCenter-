import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TablePagination, Typography, Box } from '@mui/material';
import { useState } from 'react';

const DataTable = ({ columns = [], rows = [], emptyMessage = 'No records found.' }) => {
  const [page, setPage] = useState(0);
  const [rpp, setRpp] = useState(10);

  const pageCount = Math.max(1, Math.ceil(rows.length / rpp));
  const safePage = Math.min(page, pageCount - 1);
  const slice = rows.slice(safePage * rpp, safePage * rpp + rpp);

  return (
    <Paper elevation={0} sx={{ border: '1px solid var(--vc2-border)', borderRadius: 2, overflow: 'hidden' }}>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'var(--vc2-navy)' }}>
              {columns.map((c, i) => (
                <TableCell key={`${c.key || 'col'}-${i}`} align={c.align || 'left'} sx={{ color: 'rgba(255,255,255,0.9)', fontFamily: 'Rajdhani', fontWeight: 600, fontSize: 13, letterSpacing: .5, py: 1.5, borderBottom: 'none' }}>
                  {c.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {slice.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length}>
                  <Box sx={{ py: 5, textAlign: 'center' }}>
                    <Typography color="text.secondary">{emptyMessage}</Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : slice.map((row, rowIndex) => (
              <TableRow key={row.id || rowIndex} hover sx={{ '&:last-child td': { border: 0 }, '&:hover': { bgcolor: 'rgba(26,58,107,0.04)' } }}>
                {columns.map((c, i) => (
                  <TableCell key={`${c.key || 'col'}-${i}`} align={c.align || 'left'} sx={{ fontSize: 13.5, py: 1.2 }}>
                    {c.render ? c.render(row[c.key], row) : row[c.key] ?? '—'}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={rows.length}
        page={safePage}
        rowsPerPage={rpp}
        onPageChange={(_, p) => setPage(p)}
        onRowsPerPageChange={(e) => { setRpp(+e.target.value); setPage(0); }}
        rowsPerPageOptions={[5, 10, 25, 50]}
      />
    </Paper>
  );
};

export default DataTable;
