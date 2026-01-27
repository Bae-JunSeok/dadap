import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Upload, FilePlus, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mypageService, type PortfolioFile } from '../../api/services/mypageService';
import FileItem from '../../components/MyPage/FileItem';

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

  return (
    <div className="relative flex flex-col w-full min-h-screen bg-black text-white font-sans overflow-x-hidden pt-32 pb-20">
      <div className="fixed inset-0 z-0">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/5 rounded-full blur-[120px] pointer-events-none translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none -translate-x-1/3 translate-y-1/3" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-5xl mx-auto px-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <motion.button 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  onClick={() => navigate('/mypage')}
                  className="flex items-center gap-3 text-zinc-400 hover:text-white transition-all w-fit group px-4 py-2 rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/5 backdrop-blur-sm mb-6"
              >
                  <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                  <span className="text-xs font-bold tracking-widest uppercase text-zinc-300">Back to My Page</span>
              </motion.button>
              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase"
              >
                DOCS<span className="text-indigo-500">.</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-zinc-500 mt-4 max-w-lg text-lg"
              >
                Manage your resumes and portfolios in one place.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="flex gap-3"
            >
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
            </motion.div>
          </div>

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
    </div>
  );
};

export default MyPortfolio;


