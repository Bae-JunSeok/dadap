import React from 'react';
import { Cpu, Globe, Database, Layers, Code2, Monitor } from 'lucide-react';

// 카테고리 데이터 - Semantic Variables 활용
export const CATEGORIES = [
  { id: 'os', name: '운영체제', icon: <Cpu />, colorToken: 'text-category-os', bgToken: 'bg-category-os/10', borderToken: 'border-category-os/30' }, 
  { id: 'network', name: '네트워크', icon: <Globe />, colorToken: 'text-category-network', bgToken: 'bg-category-network/10', borderToken: 'border-category-network/30' }, 
  { id: 'ds', name: '자료구조/알고리즘', icon: <Layers />, colorToken: 'text-category-dsa', bgToken: 'bg-category-dsa/10', borderToken: 'border-category-dsa/30' }, 
  { id: 'db', name: '데이터베이스', icon: <Database />, colorToken: 'text-category-db', bgToken: 'bg-category-db/10', borderToken: 'border-category-db/30' }, 
  { id: 'backend', name: '백엔드', icon: <Code2 />, colorToken: 'text-category-be', bgToken: 'bg-category-be/10', borderToken: 'border-category-be/30' }, 
  { id: 'frontend', name: '프론트엔드', icon: <Monitor />, colorToken: 'text-category-fe', bgToken: 'bg-category-fe/10', borderToken: 'border-category-fe/30' }, 
];

export const CATEGORY_SELECT_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 }
  }
};

export const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] as any } 
  }
};

export const STYLES = {
  backButton: "flex items-center gap-2 text-text-muted hover:text-text-main transition-colors group",
  headerContainer: "mb-5 text-left animate-in slide-in-from-left-2 duration-300",
  title: "text-text-main mb-1 tracking-tight",
  description: "text-text-muted text-xs font-medium",
  categoryGrid: "grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100",
  categoryItemBase: "relative flex flex-col items-center justify-center p-4 rounded-3xl border bg-bg-card border-border-subtle transition-all duration-300 group min-h-[100px] hover:scale-[1.02]",
  categoryItemIconWrapper: "mb-2 transition-transform group-hover:scale-110",
  categoryItemName: "font-bold text-sm text-text-muted group-hover:text-text-main",
  modeSelectContainer: "flex-1 flex flex-col animate-in slide-in-from-right-2 duration-300",
  selectedCategoryCard: "flex items-center justify-between p-3.5 px-4 rounded-xl border mb-5 animate-in zoom-in duration-300",
  selectedCategoryIconWrapper: "flex items-center gap-3",
  selectedCategoryIcon: "w-5 h-5",
  selectedCategoryName: "text-base font-bold text-text-main",
  modeButtonGrid: "flex-1 grid grid-cols-1 gap-3 content-start animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200",
  modeButtonBase: "group relative flex items-center p-4 px-5 rounded-2xl border transition-all duration-300 hover:scale-[1.01] text-left",
  modeButtonIconWrapper: "mr-4 p-3 rounded-full transition-transform group-hover:scale-105",
  modeButtonTitle: "text-lg font-bold text-text-main",
  modeButtonDescription: "text-xs text-text-muted font-medium"
};
