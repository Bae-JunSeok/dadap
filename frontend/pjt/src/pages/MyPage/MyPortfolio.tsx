import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FilePlus, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mypageService, type PortfolioFile } from '../../api/services/mypageService';
import FileItem from '../../components/MyPage/FileItem';
import MyPageHeader from '../../components/MyPage/MyPageHeader';

const MyPortfolio: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<PortfolioFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'RESUME' | 'PORTFOLIO'>('RESUME');
  const [uploadType, setUploadType] = useState<'RESUME' | 'PORTFOLIO'>('RESUME');

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const response = await mypageService.getPortfolioFiles();
        if (response.status === 200 && response.data) {
          setFiles(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch portfolio files:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFiles();
  }, []);

  const handleUploadClick = (type: 'RESUME' | 'PORTFOLIO') => {
    setUploadType(type);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    if (selectedFile.type !== 'application/pdf') {
      alert("Please upload PDF files only.");
      return;
    }

    setIsUploading(true);
    try {
      const response = await mypageService.uploadPortfolioFile(selectedFile, uploadType);
      if (response.status === 200 && response.data) {
        setFiles(prev => [response.data as PortfolioFile, ...prev]);
      }
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Failed to upload file.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this file?")) {
      setFiles(prev => prev.filter(f => f.fileId !== id));
    }
  };

  const filteredFiles = files.filter(file => file.fileType === activeTab);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full"
    >
      <MyPageHeader
        title="DOCS"
        description="Manage your resumes and portfolios in one place."
      >
        <div className="flex gap-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept=".pdf"
          />
          <button 
            onClick={() => handleUploadClick('RESUME')}
            disabled={isUploading}
            className="group flex items-center gap-2 bg-white/5 text-white border border-white/10 px-5 py-3 rounded-2xl font-bold hover:bg-blue-500 hover:border-blue-500 transition-all disabled:opacity-50"
          >
            <FilePlus size={18} />
            <span className="text-sm text-nowrap">Add Resume</span>
          </button>
          <button 
            onClick={() => handleUploadClick('PORTFOLIO')}
            disabled={isUploading}
            className="group flex items-center gap-2 bg-white text-black px-5 py-3 rounded-2xl font-bold hover:bg-purple-500 hover:text-white transition-all disabled:opacity-50"
          >
            {isUploading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <Upload size={18} />
            )}
            <span className="text-sm text-nowrap">Add Portfolio</span>
          </button>
        </div>
      </MyPageHeader>

      {/* Tabs */}
          <div className="flex items-center gap-8 mb-8 border-b border-white/10 px-2">
            {(['RESUME', 'PORTFOLIO'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 text-sm font-bold tracking-widest uppercase transition-all relative ${
                  activeTab === tab ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {tab === 'RESUME' ? 'Resumes' : 'Portfolios'}
                {activeTab === tab && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500" 
                  />
                )}
              </button>
            ))}
          </div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="relative min-h-[400px] p-1 rounded-[2.5rem] bg-gradient-to-b from-white/10 to-transparent shadow-2xl"
          >
            <div className="h-full w-full bg-zinc-950/80 backdrop-blur-3xl rounded-[2.4rem] p-8 md:p-12">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-64 gap-4">
                  <Loader2 className="animate-spin text-indigo-500" size={40} />
                  <p className="text-zinc-500 animate-pulse">Loading documents...</p>
                </div>
              ) : filteredFiles.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  <AnimatePresence mode="popLayout">
                    {filteredFiles.map((file) => (
                      <FileItem 
                        key={file.fileId} 
                        file={file} 
                        onDelete={handleDelete}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <div className="w-20 h-20 rounded-3xl bg-white/[0.03] flex items-center justify-center text-zinc-700 mb-6">
                    <Upload size={40} />
                  </div>
                  <h3 className="text-xl font-bold text-zinc-300 mb-2">No {activeTab === 'RESUME' ? 'resumes' : 'portfolios'}</h3>
                  <p className="text-zinc-500 max-w-xs mx-auto">
                    Start by adding your first {activeTab === 'RESUME' ? 'resume' : 'portfolio'}.
                  </p>
                </div>
              )}
          </div>
        </motion.div>
    </motion.div>
  );
};

export default MyPortfolio;


