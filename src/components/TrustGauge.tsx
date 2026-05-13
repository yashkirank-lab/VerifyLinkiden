import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { motion } from 'motion/react';

interface TrustGaugeProps {
  score: number;
  verdict: 'Safe' | 'Unsafe' | 'Caution';
}

export function TrustGauge({ score, verdict }: TrustGaugeProps) {
  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score },
  ];

  const getColor = () => {
    switch (verdict) {
      case 'Safe': return '#10b981'; // green-500
      case 'Unsafe': return '#ef4444'; // red-500
      case 'Caution': return '#f59e0b'; // amber-500
      default: return '#6b7280';
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center h-64 w-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            startAngle={90}
            endAngle={450}
            paddingAngle={0}
            dataKey="value"
            stroke="none"
          >
            <Cell fill={getColor()} />
            <Cell fill="rgba(255,255,255,0.05)" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-7xl font-serif italic tracking-tighter"
          style={{ color: getColor() }}
        >
          {score}
        </motion.span>
        <span className="text-[9px] uppercase font-bold tracking-[0.4em] opacity-40 mt-1">
          Trust Index
        </span>
      </div>
    </div>
  );
}
