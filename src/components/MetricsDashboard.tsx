'use client';

import { useAppStore } from '@/stores/useAppStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { clsx } from 'clsx';

// Generate mock time series data
const generateTimeSeriesData = () => {
  const data = [];
  const now = new Date();
  
  for (let i = 23; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    data.push({
      time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      hour: time.getHours(),
      cpu: Math.floor(Math.random() * 40) + 20,
      memory: Math.floor(Math.random() * 30) + 40,
      network: Math.floor(Math.random() * 50) + 30,
    });
  }
  return data;
};

const timeSeriesData = generateTimeSeriesData();

const alertTypeData = [
  { name: 'Info', value: 45, color: '#3b82f6' },
  { name: 'Warning', value: 25, color: '#f59e0b' },
  { name: 'Error', value: 15, color: '#ef4444' },
  { name: 'Success', value: 15, color: '#10b981' },
];

export function MetricsDashboard() {
  const { systemMetrics } = useAppStore();

  const getMetricStatus = (value: number) => {
    if (value > 80) return 'Critical';
    if (value > 60) return 'Warning';
    return 'Normal';
  };

  return (
    <div className="space-y-6">
      {/* Real-time Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">CPU Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">{systemMetrics.cpu}%</div>
              <Badge
                variant={systemMetrics.cpu > 80 ? 'destructive' : systemMetrics.cpu > 60 ? 'secondary' : 'default'}
              >
                {getMetricStatus(systemMetrics.cpu)}
              </Badge>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className={clsx(
                  'h-2 rounded-full transition-all duration-300',
                  systemMetrics.cpu > 80 ? 'bg-red-500' : systemMetrics.cpu > 60 ? 'bg-yellow-500' : 'bg-green-500'
                )}
                style={{ width: `${systemMetrics.cpu}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">{systemMetrics.memory}%</div>
              <Badge
                variant={systemMetrics.memory > 80 ? 'destructive' : systemMetrics.memory > 60 ? 'secondary' : 'default'}
              >
                {getMetricStatus(systemMetrics.memory)}
              </Badge>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className={clsx(
                  'h-2 rounded-full transition-all duration-300',
                  systemMetrics.memory > 80 ? 'bg-red-500' : systemMetrics.memory > 60 ? 'bg-yellow-500' : 'bg-green-500'
                )}
                style={{ width: `${systemMetrics.memory}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Disk Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">{systemMetrics.disk}%</div>
              <Badge
                variant={systemMetrics.disk > 80 ? 'destructive' : systemMetrics.disk > 60 ? 'secondary' : 'default'}
              >
                {getMetricStatus(systemMetrics.disk)}
              </Badge>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className={clsx(
                  'h-2 rounded-full transition-all duration-300',
                  systemMetrics.disk > 80 ? 'bg-red-500' : systemMetrics.disk > 60 ? 'bg-yellow-500' : 'bg-green-500'
                )}
                style={{ width: `${systemMetrics.disk}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Network I/O</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">{systemMetrics.network}%</div>
              <Badge
                variant={systemMetrics.network > 80 ? 'destructive' : systemMetrics.network > 60 ? 'secondary' : 'default'}
              >
                {getMetricStatus(systemMetrics.network)}
              </Badge>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className={clsx(
                  'h-2 rounded-full transition-all duration-300',
                  systemMetrics.network > 80 ? 'bg-red-500' : systemMetrics.network > 60 ? 'bg-yellow-500' : 'bg-green-500'
                )}
                style={{ width: `${systemMetrics.network}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Time Series Chart */}
        <Card>
          <CardHeader>
            <CardTitle>24-Hour Performance Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="cpu"
                  stackId="1"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey="memory"
                  stackId="2"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Alert Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Alert Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={alertTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {alertTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
