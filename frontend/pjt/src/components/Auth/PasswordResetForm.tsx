import React from 'react';
import { motion } from 'framer-motion';
import AuthInput from './AuthInput';

interface PasswordResetFormProps {
  step: number;
  values: any;
  errors: any;
  isLoading: boolean;
  apiError: string | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRequestReset: () => void;
  onConfirmReset: () => void;
  onBackToLogin: () => void;
}

const PasswordResetForm: React.FC<PasswordResetFormProps> = ({
  step,
  values,
  errors,
  isLoading,
  apiError,
  onChange,
  onRequestReset,
  onConfirmReset,
  onBackToLogin,
}) => {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h3 className="text-xl font-bold text-white">Reset Password</h3>
        <p className="text-sm text-zinc-400">
          {step === 1 && "Enter your email to receive a reset code."}
          {step === 2 && "Enter the verification code sent to your email."}
          {step === 3 && "Password reset successful!"}
        </p>
      </div>

      <div className="space-y-4">
        {step === 1 && (
          <>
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
            <button 
              onClick={onRequestReset}
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
            >
              {isLoading ? '...' : 'SEND RESET CODE'}
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <AuthInput
              id="resetCode"
              name="resetCode"
              type="text"
              value={values.resetCode}
              label="Verification Code"
              error={errors.resetCode}
              onChange={onChange}
              required
            />
            <button 
              onClick={onConfirmReset}
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
            >
              {isLoading ? '...' : 'VERIFY CODE'}
            </button>
          </>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-center text-green-400 font-medium">
              A temporary password has been sent to your email.
            </p>
            <button 
              onClick={onBackToLogin}
              className="w-full py-3 bg-zinc-800 text-white font-bold rounded-lg hover:bg-zinc-700 transition-all"
            >
              BACK TO LOGIN
            </button>
          </div>
        )}

        {apiError && <p className="text-sm text-center text-red-400 bg-red-900/50 p-3 rounded-lg">{apiError}</p>}
        
        {step !== 3 && (
          <button 
            onClick={onBackToLogin}
            className="w-full text-sm text-zinc-500 hover:text-white transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default PasswordResetForm;
