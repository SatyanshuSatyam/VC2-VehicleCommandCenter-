import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Paper, Typography, Box } from '@mui/material';
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const IncomeExpenseChart = ({ data = [] }) => (
  <Paper elevation={0} sx={{ p: 2.5, border: '1px solid var(--vc2-border)', borderRadius: 2 }}>
    <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, mb: 2 }}>Monthly Income vs Expenses</Typography>
    <Box sx={{ height: 280 }}>
      <Bar
        data={{
          labels: data.map((d) => MONTHS[Number(d.month) - 1]),
          datasets: [
            { label: 'Income (₹)', data: data.map((d) => Number(d.income) || 0), backgroundColor: 'rgba(26,58,107,0.85)', borderRadius: 4 },
            { label: 'Expenses (₹)', data: data.map((d) => Number(d.expenses ?? d.driver_cost) || 0), backgroundColor: 'rgba(230,57,70,0.7)', borderRadius: 4 },
          ],
        }}
        options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } } }}
      />
    </Box>
  </Paper>
);

export default IncomeExpenseChart;
