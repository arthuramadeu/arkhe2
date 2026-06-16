import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: number;
    positive: boolean;
  };
}

const DashboardCard = ({ title, value, icon: Icon, description, trend }: DashboardCardProps) => {
  return (
    <Card variant="elevated" className="hover:shadow-gold transition-shadow duration-300">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold text-foreground mt-1">{value}</p>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
            {trend ? (
              <p className={`text-sm mt-2 ${trend.positive ? 'text-green-500' : 'text-red-500'}`}>
                {trend.positive ? '+' : ''}{trend.value}% este mês
              </p>
            ) : (
              <p className="text-sm mt-2 opacity-0 select-none">
                0% este mês
              </p>
            )}
          </div>
          <div className="h-12 w-12 rounded-lg bg-gradient-gold flex items-center justify-center">
            <Icon className="h-6 w-6 text-primary-foreground" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DashboardCard;
