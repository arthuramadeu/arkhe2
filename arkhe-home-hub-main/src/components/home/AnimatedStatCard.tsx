import { useCountUp } from '@/hooks/useCountUp';
import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface AnimatedStatCardProps {
  icon: LucideIcon;
  value: number;
  suffix?: string;
  label: string;
  delay?: number;
}

const AnimatedStatCard = ({ icon: Icon, value, suffix = '', label, delay = 0 }: AnimatedStatCardProps) => {
  const { displayValue, elementRef, hasStarted } = useCountUp({
    end: value,
    duration: 2000,
    delay: delay,
    suffix: suffix,
  });

  return (
    <motion.div
      ref={elementRef}
      initial={{ opacity: 0, y: 30 }}
      animate={hasStarted ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.6, delay: delay / 1000, ease: 'easeOut' }}
      whileHover={{ scale: 1.05, boxShadow: '0 0 30px hsl(var(--primary) / 0.3)' }}
      className="transition-all duration-300"
    >
      <Card variant="glass" className="p-4 h-full hover:border-primary/50 transition-colors">
        <CardContent className="p-0 text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={hasStarted ? { scale: 1, opacity: 1 } : { scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.5, delay: delay / 1000 + 0.2 }}
          >
            <Icon className="h-8 w-8 text-primary mx-auto mb-2" />
          </motion.div>
          <motion.p 
            className="text-2xl font-bold text-foreground"
            initial={{ opacity: 0 }}
            animate={hasStarted ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.5, delay: delay / 1000 + 0.3 }}
          >
            {displayValue}
          </motion.p>
          <motion.p 
            className="text-xs text-muted-foreground"
            initial={{ opacity: 0 }}
            animate={hasStarted ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.5, delay: delay / 1000 + 0.4 }}
          >
            {label}
          </motion.p>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AnimatedStatCard;
