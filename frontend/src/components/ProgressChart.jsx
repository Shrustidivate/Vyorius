import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { STATUS_OPTIONS } from '../lib/taskReducer.js';

const buildData = (tasks) =>
  STATUS_OPTIONS.map((option) => ({
    name: option.label,
    count: tasks.filter((task) => task.status === option.key).length,
  }));

export default function ProgressChart({ tasks }) {
  const total = tasks.length;
  const done = tasks.filter((task) => task.status === 'done').length;
  const completion = total === 0 ? 0 : Math.round((done / total) * 100);
  const data = buildData(tasks);

  return (
    <section className="chart-card" data-testid="progress-chart">
      <div className="chart-header">
        <div>
          <h2>Progress</h2>
          <p>Live task distribution</p>
        </div>
        <div className="completion">
          <span className="completion-value">{completion}%</span>
          <span className="completion-label">Complete</span>
        </div>
      </div>

      <div className="chart-body">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ left: -10, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#dfe6e0" />
            <XAxis dataKey="name" tick={{ fill: '#0b1f19', fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fill: '#0b1f19', fontSize: 12 }} />
            <Tooltip cursor={{ fill: '#f4efe7' }} />
            <Bar dataKey="count" fill="#ff8c42" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
