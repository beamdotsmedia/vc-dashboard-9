import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const KPICard = ({ title, value, icon: Icon, description, trend, trendValue }) => {
  return (
    <div className="bg-card text-card-foreground rounded-xl border border-border p-6 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="mt-1 text-2xl font-bold tracking-tight">{value}</h3>
          {description && (
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          )}
          {trend && (
            <div className={cn(
              "mt-2 flex items-center text-xs font-medium",
              trend === 'up' ? "text-emerald-500" : "text-rose-500"
            )}>
              <span>{trend === 'up' ? '↑' : '↓'}</span>
              <span className="ml-1">{trendValue}</span>
              <span className="ml-1 text-muted-foreground">vs last period</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className="rounded-full bg-primary/10 p-3 text-primary">
            <Icon size={24} />
          </div>
        )}
      </div>
    </div>
  );
};

export default KPICard;
