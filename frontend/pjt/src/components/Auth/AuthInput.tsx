import React from 'react';

interface AuthInputProps {
  id: string;
  name: string;
  type: string;
  value: string;
  label: string;
  placeholder?: string;
  error?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
}

const AuthInput: React.FC<AuthInputProps> = ({
  id,
  name,
  type,
  value,
  label,
  placeholder = '',
  error,
  onChange,
  required = false,
}) => {
  return (
    <div className="flex flex-col space-y-1.5">
      <label 
        htmlFor={id} 
        className="text-sm font-semibold text-zinc-400 ml-1"
      >
        {label}
      </label>
      <input 
        type={type} 
        id={id} 
        name={name} 
        value={value} 
        onChange={onChange} 
        required={required} 
        className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-all"
        placeholder={placeholder || label}
      />
      {error && <p className="text-xs text-red-400 mt-1 ml-1 font-medium">{error}</p>}
    </div>
  );
};

export default AuthInput;
