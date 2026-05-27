import { Card, CardContent, Typography, Box } from '@mui/material';

const MetricCard = ({ title, value, subtitle, icon, accent = false }) => (
  <Card elevation={0} sx={{
    borderRadius:2, border:'1px solid var(--vc2-border)',
    bgcolor: accent ? 'var(--vc2-navy)' : 'var(--vc2-surface)',
    color:   accent ? '#fff' : 'var(--vc2-text)',
    transition:'transform .2s, box-shadow .2s',
    '&:hover': { transform:'translateY(-2px)', boxShadow:'0 8px 24px rgba(0,0,0,0.1)' },
  }}>
    <CardContent sx={{ p:'20px !important' }}>
      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <Box>
          <Typography variant="caption" sx={{ textTransform:'uppercase', letterSpacing:1.5, fontWeight:600, opacity:.6, fontSize:10.5 }}>
            {title}
          </Typography>
          <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:28, lineHeight:1.1, mt:0.5 }}>
            {value}
          </Typography>
          {subtitle && <Typography variant="caption" sx={{ opacity:.6 }}>{subtitle}</Typography>}
        </Box>
        {icon && <Box sx={{ opacity:.4, fontSize:32 }}>{icon}</Box>}
      </Box>
    </CardContent>
  </Card>
);
export default MetricCard;
