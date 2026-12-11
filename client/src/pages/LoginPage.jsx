import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { useAuth } from '../context/auth-context.js';
import { loginSchema } from '../lib/authSchemas.js';
import { consumeFlash } from '../lib/flash.js';
import { applyServerErrors } from '../lib/formErrors.js';
import { locationPath } from '../lib/redirect.js';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = locationPath(location.state?.from);

  const [flash] = useState(() => consumeFlash());
  const [formError, setFormError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setFormError(null);
    clearErrors();

    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (error) {
      applyServerErrors(error, setError, setFormError);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      description="Log in to pick up where you left off."
      footer={
        <>
          New to JobTrail?{' '}
          <Link className="font-medium text-pine hover:underline" to="/register">
            Create an account
          </Link>
        </>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        {flash && (
          <p
            role="status"
            className="rounded-control border border-warning/30 bg-warning/10 px-3 py-2 text-meta text-warning"
          >
            {flash}
          </p>
        )}
        {formError && (
          <p
            role="alert"
            className="rounded-control border border-danger/30 bg-danger/10 px-3 py-2 text-meta text-danger"
          >
            {formError}
          </p>
        )}

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Your password"
          error={errors.password?.message}
          rightAdornment={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="flex h-8 w-8 items-center justify-center rounded-control text-muted hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
          {...register('password')}
        />

        <Button type="submit" loading={isSubmitting} className="mt-2 w-full">
          Log in
        </Button>
      </form>
    </AuthLayout>
  );
}
