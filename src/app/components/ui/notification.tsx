import { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { AlertCircle, CheckCircle, XCircle, Info } from 'lucide-react';

interface NotificationProps {
  type?: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  children: ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  dismissible?: boolean;
  onDismiss?: () => void;
}

export function Notification({ 
  type = 'info', 
  title, 
  children, 
  action, 
  dismissible = true, 
  onDismiss 
}: NotificationProps) {
  const getIcon = () => {
    switch (type) {
      case 'success': return <CheckCircle className="size-5 text-green-600" />;
      case 'error': return <XCircle className="size-5 text-emerald-700" />;
      case 'warning': return <AlertCircle className="size-5 text-emerald-600" />;
      default: return <Info className="size-5 text-emerald-600" />;
    }
  };

  const getStyles = () => {
    switch (type) {
      case 'success': return 'border-green-200 bg-green-50';
      case 'error': return 'border-gray-200 bg-gray-50';
      case 'warning': return 'border-emerald-200 bg-emerald-50';
      default: return 'border-emerald-200 bg-emerald-50';
    }
  };

  return (
    <Card className={`${getStyles()} ${dismissible ? 'pr-8' : ''}`}>
      <CardHeader className="pb-2">
        <div className="flex items-start gap-3">
          {getIcon()}
          {title && <CardTitle className="text-sm">{title}</CardTitle>}
          {dismissible && onDismiss && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onDismiss}
              className="ml-auto -mr-2 -mt-1"
            >
              ×
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="text-sm text-muted-foreground">
          {children}
        </div>
        {action && (
          <div className="mt-3">
            <Button size="sm" onClick={action.onClick}>
              {action.label}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Usage examples:
export const SuccessNotification = (props: Omit<NotificationProps, 'type'>) => (
  <Notification type="success" {...props} />
);

export const ErrorNotification = (props: Omit<NotificationProps, 'type'>) => (
  <Notification type="error" {...props} />
);

export const WarningNotification = (props: Omit<NotificationProps, 'type'>) => (
  <Notification type="warning" {...props} />
);

export const InfoNotification = (props: Omit<NotificationProps, 'type'>) => (
  <Notification type="info" {...props} />
);
