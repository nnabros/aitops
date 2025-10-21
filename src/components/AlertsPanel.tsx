'use client';

import { useAppStore } from '@/stores/useAppStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { clsx } from 'clsx';

export function AlertsPanel() {
  const { alerts, acknowledgeAlert, addAlert } = useAppStore();

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error':
        return '🚨';
      case 'warning':
        return '⚠️';
      case 'success':
        return '✅';
      case 'info':
      default:
        return 'ℹ️';
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'error':
        return 'border-red-200 bg-red-50';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50';
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'info':
      default:
        return 'border-blue-200 bg-blue-50';
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return timestamp.toLocaleDateString();
  };

  const generateTestAlert = () => {
    const types = ['info', 'warning', 'error', 'success'] as const;
    const messages = [
      'Database connection pool exhausted',
      'SSL certificate expires in 7 days',
      'Service unavailable: API Gateway',
      'Backup verification completed',
      'Memory leak detected in user-service',
      'Load balancer health check passed',
      'Disk space critical on /var/log',
      'New deployment successful',
    ];
    
    const type = types[Math.floor(Math.random() * types.length)];
    const message = messages[Math.floor(Math.random() * messages.length)];
    
    addAlert({ type, message, acknowledged: false });
  };

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged);
  const acknowledgedAlerts = alerts.filter(alert => alert.acknowledged);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">System Alerts</h2>
          <p className="text-muted-foreground">
            {unacknowledgedAlerts.length} unacknowledged, {acknowledgedAlerts.length} acknowledged
          </p>
        </div>
        <Button onClick={generateTestAlert} variant="outline">
          Generate Test Alert
        </Button>
      </div>

      {/* Unacknowledged Alerts */}
      {unacknowledgedAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-red-500">🚨</span>
              Unacknowledged Alerts
              <Badge variant="destructive">{unacknowledgedAlerts.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {unacknowledgedAlerts.map((alert) => (
              <div
                key={alert.id}
                className={clsx(
                  'p-4 rounded-lg border-2 transition-all duration-200 hover:shadow-md',
                  getAlertColor(alert.type)
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{getAlertIcon(alert.type)}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge
                          variant={
                            alert.type === 'error'
                              ? 'destructive'
                              : alert.type === 'warning'
                              ? 'secondary'
                              : 'default'
                          }
                        >
                          {alert.type.toUpperCase()}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {formatTimeAgo(alert.timestamp)}
                        </span>
                      </div>
                      <p className="font-medium">{alert.message}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => acknowledgeAlert(alert.id)}
                  >
                    Acknowledge
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Acknowledged Alerts */}
      {acknowledgedAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-green-500">✅</span>
              Acknowledged Alerts
              <Badge variant="secondary">{acknowledgedAlerts.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {acknowledgedAlerts.map((alert) => (
              <div
                key={alert.id}
                className={clsx(
                  'p-4 rounded-lg border opacity-75',
                  getAlertColor(alert.type)
                )}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl opacity-50">{getAlertIcon(alert.type)}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="opacity-50">
                        {alert.type.toUpperCase()}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {formatTimeAgo(alert.timestamp)}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        ACKNOWLEDGED
                      </Badge>
                    </div>
                    <p className="font-medium opacity-75">{alert.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {alerts.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-xl font-semibold mb-2">All Clear!</h3>
            <p className="text-muted-foreground text-center mb-4">
              No alerts at the moment. Your systems are running smoothly.
            </p>
            <Button onClick={generateTestAlert} variant="outline">
              Generate Test Alert
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

