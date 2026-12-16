import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Paper, Typography, Box } from '@mui/material';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const BreakEvenChart = ({ data = [] }) => (
  <Paper elevation={0} sx={{ p: 2.5, border: '1px solid var(--vc2-border)', borderRadius: 2 }}>
    <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, mb: 2 }}>Break-Even — Per Car</Typography>
    <Box sx={{ height: 300 }}>
      <Bar
        data={{
          labels: data.map((d) => d.model || d.registrationNumber),
          datasets: [
            { label: 'Earnings', data: data.map((d) => Number(d.totalEarnings) || 0), backgroundColor: 'rgba(45,106,79,0.8)', borderRadius: 4 },
            { label: 'Cost (expenses + EMI)', data: data.map((d) => (Number(d.totalExpenses) || 0) + (Number(d.emiPaid) || 0)), backgroundColor: 'rgba(230,57,70,0.7)', borderRadius: 4 },
          ],
        }}
        options={{ responsive: true, maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { position: 'top' } } }}
      />
    </Box>
  </Paper>
);

export default BreakEvenChart;
