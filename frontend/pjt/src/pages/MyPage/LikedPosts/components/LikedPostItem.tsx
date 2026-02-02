import React from 'react';
import { Heart } from 'lucide-react';
import type { LikedPostItemProps } from '../LikedPosts.types';
import { STYLES } from '../LikedPosts.constants';

export const LikedPostItem: React.FC<LikedPostItemProps> = ({ item, onRemove, onView }) => (
  <div className={STYLES.itemWrapper}>
    <div>
      <h3 className={STYLES.title}>{item.title}</h3>
      <div className={STYLES.meta}>{item.author} • {item.date}</div>
    </div>
    <div className="flex items-center gap-4">
      {item.likes !== undefined && (
        <div className="text-sm text-text-muted">{item.likes}</div>
      )}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onRemove(item.id, item.type)}
          title="Unlike"
          className={STYLES.unlikeBtn}
        >
          <Heart size={16} />
        </button>
        <button 
          onClick={() => onView(item.id, item.type)} 
          className={STYLES.viewBtn}
        >
          View
        </button>
      </div>
    </div>
  </div>
);
