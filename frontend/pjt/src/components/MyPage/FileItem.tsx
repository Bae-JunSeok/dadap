import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Trash2, ExternalLink } from 'lucide-react';
import { type PortfolioFile } from '../../api/services/portfolioService';

interface FileItemProps {
  file: PortfolioFile;
  onDelete?: (id: number) => void;
}

const FileItem: React.FC<FileItemProps> = ({ file, onDelete }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative flex items-center justify-between p-5 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all"
    >
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform ${
          file.type === 'RESUME' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'
        }`}>
          <FileText size={24} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-zinc-200 font-medium group-hover:text-white transition-colors truncate max-w-[200px] md:max-w-md">
              {file.title}
            </h3>
            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
              file.type === 'RESUME' 
                ? 'border-blue-500/30 text-blue-400 bg-blue-500/5' 
                : 'border-purple-500/30 text-purple-400 bg-purple-500/5'
            }`}>
              {file.type}
            </span>
          </div>
          <p className="text-zinc-500 text-xs mt-1">
            Uploaded on {file.createdAt}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button 
          onClick={() => window.open(file.fileUrl, '_blank')}
          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-all"
          title="Preview"
        >
          <ExternalLink size={18} />
        </button>
        {onDelete && (
          <button 
            onClick={() => onDelete(file.id)}
            className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-400/10 transition-all"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default FileItem;
