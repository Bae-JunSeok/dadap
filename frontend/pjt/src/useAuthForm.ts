import { useState, useCallback } from 'react';

// API 요청 타입 (src/types/api/auth.ts 에 정의되어 있다고 가정)
import type { LoginRequest, SignUpRequest } from '../types/api/auth';

// 폼 입력 값 타입
type FormValues = SignUpRequest & {
  confirmPassword?: string;
};

// 유효성 검사 에러 타입
type FormErrors = Partial<Record<keyof FormValues, string>>;

export const useAuthForm = (isLoginMode: boolean) => {
  const [values, setValues] = useState<FormValues>({
    email: '',
    password: '',
    nickname: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = useCallback(() => {
    const newErrors: FormErrors = {};
    if (!values.email) {
      newErrors.email = '이메일을 입력해주세요.';
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      newErrors.email = '올바른 이메일 형식이 아닙니다.';
    }

    if (!values.password) {
      newErrors.password = '비밀번호를 입력해주세요.';
    } else if (values.password.length < 8) {
      newErrors.password = '비밀번호는 8자 이상이어야 합니다.';
    }

    if (!isLoginMode) {
      if (!values.nickname) {
        newErrors.nickname = '닉네임을 입력해주세요.';
      }
      if (values.password !== values.confirmPassword) {
        newErrors.confirmPassword = '비밀번호가 일치하지 않습니다.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [values, isLoginMode]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const getLoginPayload = (): LoginRequest => {
    return {
      email: values.email,
      password: values.password,
    };
  };

  const getSignUpPayload = (): SignUpRequest => {
    return {
      email: values.email,
      password: values.password,
      nickname: values.nickname,
    };
  };

  return {
    values,
    errors,
    validate,
    handleChange,
    getLoginPayload,
    getSignUpPayload,
  };
};