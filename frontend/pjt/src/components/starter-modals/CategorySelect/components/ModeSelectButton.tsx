import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Swords } from 'lucide-react';
import type { ModeSelectButtonProps } from '../CategorySelect.types';
import { STYLES, ITEM_VARIANTS } from '../CategorySelect.constants';

export const ModeSelectButton: React.FC<ModeSelectButtonProps> = ({ mode, onClick }) => {
  const isPractice = mode === 'practice';
  const icon = isPractice ? <Sparkles className="w-6 h-6" /> : <Swords className="w-6 h-6" />;
  const title = isPractice ? '연습 모드' : '실전 모드';
  const description = isPractice ? 'AI 힌트 및 피드백 제공' : '실제와 동일한 무제한 환경';
  const bgColor = isPractice ? 'from-accent-primary/10 to-accent-primary/5' : 'from-status-error/10 to-status-error/5';
  const borderColor = isPractice ? 'border-accent-primary/30 hover:border-accent-primary' : 'border-status-error/30 hover:border-status-error';
  const iconBgColor = isPractice ? 'bg-accent-primary/20 text-accent-primary' : 'bg-status-error/20 text-status-error';

  return (
    <motion.button
      variants={ITEM_VARIANTS}
      onClick={() => onClick(mode)}
      className={`${STYLES.modeButtonBase} bg-gradient-to-br ${bgColor} ${borderColor}`}
    >
      <div className={`${STYLES.modeButtonIconWrapper} ${iconBgColor}`}>
        {icon}
      </div>
      <div>
        <h3 className={STYLES.modeButtonTitle}>{title}</h3>
        <p className={STYLES.modeButtonDescription}>{description}</p>
      </div>
    </motion.button>
  );
};
