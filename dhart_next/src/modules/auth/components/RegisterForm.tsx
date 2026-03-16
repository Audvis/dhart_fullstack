"use client";

import { useState, FormEvent } from 'react';
import { useAuthStore } from '../store/authStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, FormField } from '@/src/shared/ui/atoms';
import { validateEmail, validatePassword, validateUsername } from '@/src/lib/security/validation';

export default function RegisterForm() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
  });
  const [validationError, setValidationError] = useState('');
  const { register, isLoading, error, clearError } = useAuthStore();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setValidationError('');
  };

  const validateForm = (): boolean => {
    // Validate username
    const usernameValidation = validateUsername(formData.username);
    if (!usernameValidation.isValid) {
      setValidationError(usernameValidation.error || 'Usuario inválido');
      return false;
    }

    // Validate email
    if (!validateEmail(formData.email)) {
      setValidationError('Email inválido. Por favor ingresa un email válido');
      return false;
    }

    // Validate password
    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      setValidationError(passwordValidation.error || 'Contraseña inválida');
      return false;
    }

    // Check password confirmation
    if (formData.password !== formData.confirmPassword) {
      setValidationError('Las contraseñas no coinciden');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();
    setValidationError('');

    if (!validateForm()) {
      return;
    }

    try {
      await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
      });
      router.push('/shop');
    } catch (error) {
      // Error is handled by the store
      console.error('Registration failed:', error);
    }
  };

  const displayError = validationError || error;

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 text-center">
          Crear Cuenta
        </h2>

        {displayError && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-400 rounded-md text-sm">
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Nombre"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="Juan"
              disabled={isLoading}
            />
            <FormField
              label="Apellido"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Pérez"
              disabled={isLoading}
            />
          </div>

          <FormField
            label="Usuario"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
            placeholder="juanperez"
            disabled={isLoading}
          />

          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="juan@ejemplo.com"
            disabled={isLoading}
          />

          <FormField
            label="Contraseña"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder="••••••••"
            disabled={isLoading}
          />

          <FormField
            label="Confirmar Contraseña"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            placeholder="••••••••"
            disabled={isLoading}
          />

          <Button type="submit" disabled={isLoading} fullWidth>
            {isLoading ? 'Creando cuenta...' : 'Crear Cuenta'}
          </Button>
        </form>
      </div>
    </div>
  );
}
