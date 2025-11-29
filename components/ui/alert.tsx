import React from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';

const alertVariants = {
  default: 'bg-background text-foreground',
  destructive: 'border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive',
  success: 'border-green-500/50 text-green-600 dark:border-green-500 [&>svg]:text-green-600',
  warning: 'border-yellow-500/50 text-yellow-600 dark:border-yellow-500 [&>svg]:text-yellow-600',
};

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof alertVariants;
  title?: string;
  icon?: React.ReactNode;
}

export function Alert({ className, variant = "default", title, icon, children, ...props }: AlertProps) {
  let IconToRender = icon;
  if (!IconToRender) {
    if (variant === 'destructive') IconToRender = <XCircle className="h-4 w-4" />;
    else if (variant === 'success') IconToRender = <CheckCircle2 className="h-4 w-4" />;
    else if (variant === 'warning') IconToRender = <AlertCircle className="h-4 w-4" />;
    else IconToRender = <Info className="h-4 w-4" />;
  }

  return (
    <div
      role="alert"
      className={cn(
        "relative w-full rounded-lg border p-4 [&>svg~*]:pl-7 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground",
        alertVariants[variant],
        className
      )}
      {...props}
    >
      {IconToRender}
      <div className="text-sm font-medium leading-none tracking-tight mb-1">{title}</div>
      <div className="text-sm [&_p]:leading-relaxed">{children}</div>
    </div>
  )
}
