import React, { useState, useEffect, useRef } from 'react';
import MypageModal from '../../components/MyPage/MypageModal';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Camera, User, Mail, Lock, 
  Briefcase, Save, AlertCircle, CheckCircle2, ChevronDown 
} from 'lucide-react';
import type { RootState } from '../../redux/store';
import { updateUserInfo } from '../../redux/slices/authSlice';
import { mypageService } from '../../api/services/mypageService';
import MyPageHeader from '../../components/MyPage/MyPageHeader';
import { motion } from 'framer-motion';

const AccountSettings: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { nickname, email, profileImage, socialType } = useSelector((state: RootState) => state.auth);
  const [isLoading, setIsLoading] = useState(false);
  // 마이페이지 모달 상태
  const [modal, setModal] = useState<{
    open: boolean;
    message: string;
    type?: 'success' | 'error' | 'info';
    title?: string;
    buttonText?: string;
  }>({ open: false, message: '', type: 'success' });
  const [isImageLoading, setIsImageLoading] = useState(false);
  const isSocialUser = !!socialType;

  // 폼 상태 관리
  const [formData, setFormData] = useState({
    nickname: '',
    email: '',
    bio: '한줄로 나를 소개해주세요.',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // 초기 정보 세팅 (서버에서 상세 정보 가져오기)
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await mypageService.getUserMe();
        if (response.status === 200) {
          const { nickname, email, bio, socialType: serverSocialType } = response.data;
          setFormData(prev => ({
            ...prev,
            nickname: nickname || '',
            email: email || '',
            bio: bio || '',
          }));
          // 전역 상태도 한 번 더 업데이트 (동기화)
          dispatch(updateUserInfo({ 
            nickname, 
            profileImage: response.data.profileImageUrl,
            socialType: serverSocialType 
          }));
        }
      } catch (error) {
        console.error("Failed to fetch user data:", error);
        // 에러 시 Redux에 있는 기본 정보라도 사용
        if (nickname || email) {
          setFormData(prev => ({
            ...prev,
            nickname: nickname || '',
            email: email || '',
          }));
        }
      }
    };

    fetchUserData();
  }, [dispatch]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImageLoading(true);
    try {
      const response = await mypageService.uploadProfileImage(file);
      if (response.status === 200) {
        // 캐시 방지를 위해 타임스탬프 추가
        const newImageUrl = `${response.data.profileImageUrl}?t=${new Date().getTime()}`;
        dispatch(updateUserInfo({ profileImage: newImageUrl }));
        setModal({
          open: true,
          message: '프로필 이미지가 변경되었습니다.',
          type: 'success',
        });
      }
    } catch (error) {
      console.error("Failed to upload image:", error);
      setModal({
        open: true,
        message: '이미지 업로드에 실패했습니다.',
        type: 'error',
      });
    } finally {
      setIsImageLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleImageRemove = () => {
    if (!profileImage) return;
    setModal({
      open: true,
      message: '프로필 이미지를 삭제하시겠습니까?',
      type: 'confirm',
      title: '경고',
      buttonText: undefined,
      // 경고 느낌을 위해 confirmType 추가
      confirmType: 'error',
    });
  };

  // 실제 삭제 동작 함수
  const confirmRemoveProfileImage = async () => {
    setIsImageLoading(true);
    try {
      const response = await mypageService.deleteProfileImage();
      if (response.status === 200) {
        dispatch(updateUserInfo({ profileImage: null }));
        setModal({
          open: true,
          message: '프로필 이미지가 삭제되었습니다.',
          type: 'success',
        });
      }
    } catch (error) {
      console.error("Failed to delete image:", error);
      setModal({
        open: true,
        message: '이미지 삭제에 실패했습니다.',
        type: 'error',
      });
    } finally {
      setIsImageLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // 1. 프로필 정보 업데이트 (닉네임, 소개)
      const profileResponse = await mypageService.updateProfile({
        nickname: formData.nickname,
        bio: formData.bio
      });

      if (profileResponse.status === 200) {
        dispatch(updateUserInfo({ 
          nickname: formData.nickname,
          bio: formData.bio
        }));
      }

      // 2. 비밀번호 변경 (입력된 경우에만)
      if (formData.currentPassword && formData.newPassword) {
        if (formData.newPassword !== formData.confirmPassword) {
          setModal({
            open: true,
            message: '새 비밀번호가 일치하지 않습니다.',
            type: 'error',
          });
          setIsLoading(false);
          return;
        }

        const passwordResponse = await mypageService.changePassword({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword
        });

        if (passwordResponse.status !== 200) {
          throw new Error("비밀번호 변경에 실패했습니다.");
        }
      }

      setModal({
        open: true,
        message: '정보가 성공적으로 수정되었습니다.',
        type: 'success',
      });
      
      // 비밀번호 필드 초기화
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));

    } catch (error: any) {
      console.error("Update failed:", error);
      setModal({
        open: true,
        message: error.response?.data?.message || '정보 수정 중 오류가 발생했습니다.',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <MypageModal
        open={modal.open}
        message={modal.message}
        onClose={() => {
          setModal({ ...modal, open: false });
          if (modal.type === 'success' && modal.message === '정보가 성공적으로 수정되었습니다.') {
            navigate('/mypage');
          }
        }}
        type={modal.type}
        title={modal.title}
        buttonText={modal.buttonText}
        onConfirm={modal.type === 'confirm' ? () => {
          setModal({ ...modal, open: false });
          setTimeout(() => confirmRemoveProfileImage(), 100);
        } : undefined}
        onCancel={modal.type === 'confirm' ? () => setModal({ ...modal, open: false }) : undefined}
        confirmType={modal.confirmType}
      />
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full"
      >
        <div className="relative z-10 w-full max-w-6xl mx-auto">
        
        {/* Header Section */}
        <MyPageHeader
          title="Account Settings"
          description="개인정보 및 계정 보안 설정을 관리하세요."
          backLabel="Back to Dashboard"
          showDot={false}
        />

        {/* Settings Form Container */}
        <div className="p-8 md:p-10 border border-white/10 rounded-3xl bg-white/[0.02] backdrop-blur-md">
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-10">
            
            {/* 1. Profile Image Section */}
            <div className="flex flex-col items-center sm:flex-row gap-8 pb-10 border-b border-white/5">
              <div 
                className="relative group cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-28 h-28 rounded-full border-2 border-white/10 overflow-hidden bg-zinc-900 relative">
                  <img 
                    src={profileImage || "/images/cat_mascot.png"} 
                    alt="Profile" 
                    className={`w-full h-full object-cover transition-opacity ${isImageLoading ? 'opacity-30' : 'opacity-100'}`} 
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/images/cat_mascot.png";
                    }}
                  />
                  {isImageLoading && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
                {/* Hover Overlay */}
                <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Camera className="text-white" size={24} />
                </div>
              </div>
              
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-lg font-bold text-white mb-1">Profile Photo</h3>
                <p className="text-sm text-zinc-500 mb-4">
                  .png, .jpg 파일을 업로드해주세요. (최대 2MB)
                </p>
                <div className="flex gap-3 justify-center sm:justify-start">
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                  <button 
                    type="button" 
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    disabled={isImageLoading}
                    className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider text-white transition-colors disabled:opacity-50"
                  >
                    Upload New
                  </button>
                  <button 
                    type="button" 
                    onClick={handleImageRemove}
                    disabled={isImageLoading || !profileImage}
                    className="px-4 py-2 rounded-lg border border-white/10 hover:border-rose-500/50 hover:text-rose-400 text-xs font-bold uppercase tracking-wider text-zinc-500 transition-colors disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Basic Info Section */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-4">Basic Information</h3>
              
              <div className="grid grid-cols-1 gap-6">
                <InputField 
                  label="Nickname" 
                  name="nickname" 
                  icon={<User size={16} />} 
                  value={formData.nickname} 
                  onChange={handleChange} 
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Bio</label>
                <textarea 
                  name="bio"
                  rows={3}
                  value={formData.bio}
                  onChange={handleChange}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-sm text-zinc-300 focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/5 transition-all resize-none placeholder:text-zinc-700"
                />
              </div>

              <InputField 
                label="Email Address" 
                name="email" 
                icon={<Mail size={16} />} 
                value={formData.email} 
                onChange={handleChange}
                disabled 
                helperText="이메일은 변경할 수 없습니다."
              />
            </div>

            {/* 3. Security Section */}
            <div className="space-y-6 pt-6 border-t border-white/5">
              <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-4">Security</h3>
              
              {isSocialUser ? (
                <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 flex items-start gap-3">
                  <AlertCircle size={18} className="text-indigo-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-zinc-300 font-medium">소셜 계정 로그인</p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {socialType} 계정으로 로그인되었습니다. 
                      비밀번호 관리 및 보안 설정은 해당 소셜 서비스에서 관리하실 수 있습니다.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <InputField 
                    label="Current Password" 
                    name="currentPassword" 
                    type="password"
                    icon={<Lock size={16} />} 
                    value={formData.currentPassword} 
                    onChange={handleChange} 
                    placeholder="현재 비밀번호를 입력하세요"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputField 
                      label="New Password" 
                      name="newPassword" 
                      type="password"
                      icon={<Lock size={16} />} 
                      value={formData.newPassword} 
                      onChange={handleChange} 
                      placeholder="새 비밀번호"
                    />
                    <InputField 
                      label="Confirm Password" 
                      name="confirmPassword" 
                      type="password"
                      icon={<CheckCircle2 size={16} />} 
                      value={formData.confirmPassword} 
                      onChange={handleChange} 
                      placeholder="새 비밀번호 확인"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-4 pt-4">
              <button 
                type="button" 
                onClick={() => navigate('/mypage')}
                className="px-6 py-3 rounded-xl border border-white/10 text-zinc-400 hover:text-white hover:bg-white/5 text-xs font-bold uppercase tracking-wider transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={isLoading}
                className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/20 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Saving...' : (
                  <>
                    <Save size={16} /> Save Changes
                  </>
                )}
              </button>
            </div>

          </form>
        </div>

      </div>
    </motion.div>
    </>
  );
};

// 재사용 가능한 인풋 컴포넌트
interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  helperText?: string;
}

const InputField: React.FC<InputFieldProps> = ({ label, icon, helperText, className, ...props }) => (
  <div className="flex flex-col gap-2 w-full">
    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">{label}</label>
    <div className="relative group">
      {icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-indigo-400 transition-colors pointer-events-none">
          {icon}
        </div>
      )}
      <input 
        className={`w-full bg-black/20 border border-white/10 rounded-xl p-3 ${icon ? 'pl-11' : 'pl-4'} text-sm text-zinc-300 focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/5 disabled:opacity-50 disabled:cursor-not-allowed transition-all placeholder:text-zinc-700 ${className}`}
        {...props}
      />
    </div>
    {helperText && (
      <p className="text-[10px] text-zinc-600 flex items-center gap-1 ml-1">
        <AlertCircle size={10} /> {helperText}
      </p>
    )}
  </div>
);

// SelectField 컴포넌트
interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  icon?: React.ReactNode;
  options: string[];
}

const SelectField: React.FC<SelectFieldProps> = ({ label, icon, options, className, ...props }) => (
  <div className="flex flex-col gap-2 w-full">
    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">{label}</label>
    <div className="relative group">
      {icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-indigo-400 transition-colors pointer-events-none">
          {icon}
        </div>
      )}
      <select 
        className={`w-full bg-black/20 border border-white/10 rounded-xl p-3 ${icon ? 'pl-11' : 'pl-4'} pr-10 text-sm text-zinc-300 focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/5 disabled:opacity-50 disabled:cursor-not-allowed transition-all appearance-none cursor-pointer ${className}`}
        {...props}
      >
        <option value="" disabled>Select your job title</option>
        {options.map((option) => (
          <option key={option} value={option} className="bg-zinc-900 text-zinc-300 py-2">
            {option}
          </option>
        ))}
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none group-hover:text-zinc-300 transition-colors">
        <ChevronDown size={16} />
      </div>
    </div>
  </div>
);

export default AccountSettings;