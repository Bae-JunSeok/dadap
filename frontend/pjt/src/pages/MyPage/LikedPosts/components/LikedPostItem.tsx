import React from 'react';
import { Trash2 } from 'lucide-react';
import type { LikedPostItemProps } from '../LikedPosts.types';
import { STYLES } from '../LikedPosts.constants';

export const LikedPostItem: React.FC<LikedPostItemProps> = ({ item, onRemove, onView }) => (
  <div className={STYLES.itemWrapper}>
    <div>
      <h3 className={STYLES.title}>{item.title}</h3>
      <div className={STYLES.meta}>{item.author} • {item.date}</div>
    </div>
    <div className="flex items-center gap-2">
      <button
        onClick={() => onRemove(item.id, item.type)}
        title="삭제"
        aria-label="삭제"
        className={STYLES.unlikeBtn}
      >
        <Trash2 size={16} />
      </button>
      <button 
        onClick={() => onView(item.id, item.type)} 
        className={STYLES.viewBtn}
      >
        View
      </button>
    </div>
  </div>
);
