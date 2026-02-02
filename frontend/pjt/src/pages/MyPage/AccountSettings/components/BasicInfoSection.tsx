import React from 'react';
import { User, Mail } from 'lucide-react';
import { InputField } from './InputField';
import { STYLES } from '../AccountSettings.constants';

interface BasicInfoSectionProps {
  formData: {
    nickname: string;
    email: string;
    bio: string;
  };
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

export const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({ formData, onChange }) => (
  <div className="space-y-6">
    <h3 className={STYLES.sectionTitle}>Basic Information</h3>
    
    <div className="grid grid-cols-1 gap-6">
      <InputField 
        label="Nickname" 
        name="nickname" 
        icon={<User size={16} />} 
        value={formData.nickname} 
        onChange={onChange} 
      />
    </div>

    <div className="space-y-2">
      <label className={STYLES.label}>Bio</label>
      <textarea 
        name="bio"
        rows={3}
        value={formData.bio}
        onChange={onChange}
        className={STYLES.textarea}
      />
    </div>

    <InputField 
      label="Email Address" 
      name="email" 
      icon={<Mail size={16} />} 
      value={formData.email} 
      onChange={onChange}
      disabled 
      helperText="이메일은 변경할 수 없습니다."
    />
  </div>
);
