import React from 'react';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, color }) => (
  <div className="p-6 rounded-[2rem] border border-white/5 bg-white/[0.02] backdrop-blur-md">
    <div className={`mb-3 ${color}`}>{icon}</div>
    <div className="text-2xl font-black italic tracking-tighter text-white uppercase">{value}</div>
    <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">{label}</div>
  </div>
);

export default StatCard;
