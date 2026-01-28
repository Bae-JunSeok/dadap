import React from 'react';
import { motion } from 'framer-motion';
import AuthInput from './AuthInput';
import SocialLogin from './SocialLogin';

interface SignUpFormProps {
  values: any;
  errors: any;
  isLoading: boolean;
  apiError: string | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (mode: 'signup') => void;
  onToggleMode: () => void;
  onSocialLogin: (provider: 'github' | 'google') => void;
}

const SignUpForm: React.FC<SignUpFormProps> = ({
  values,
  errors,
  isLoading,
  apiError,
  onChange,
  onSubmit,
  onToggleMode,
  onSocialLogin,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit('signup');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AuthInput
          id="email"
          name="email"
          type="email"
          value={values.email}
          label="Email"
          error={errors.email}
          onChange={onChange}
          required
        />
        <AuthInput
          id="nickname"
          name="nickname"
          type="text"
          value={values.nickname}
          label="Nickname"
          error={errors.nickname}
          onChange={onChange}
          required
        />
        <AuthInput
          id="password"
          name="password"
          type="password"
          value={values.password}
          label="Password"
          error={errors.password}
          onChange={onChange}
          required
        />
        <AuthInput
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          value={values.confirmPassword}
          label="Confirm Password"
          error={errors.confirmPassword}
          onChange={onChange}
          required
        />

        {apiError && <p className="text-sm text-center text-red-400 bg-red-900/50 p-3 rounded-lg">{apiError}</p>}
        
        <button type="submit" 
          className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-lg shadow-lg shadow-indigo-600/30 hover:shadow-xl hover:shadow-indigo-600/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1"
          disabled={isLoading}>
          {isLoading ? '...' : 'CREATE ACCOUNT'}
        </button>
      </form>

      <SocialLogin onSocialLogin={onSocialLogin} />

      <div className="text-center text-sm text-zinc-400">
        Already have an account?
        <button onClick={onToggleMode} className="font-bold text-indigo-400 hover:text-indigo-300 ml-1 transition-colors">
          Login
        </button>
      </div>
    </div>
  );
};

export default SignUpForm;
