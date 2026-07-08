'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, UserPlus, AlertCircle, ChevronRight, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import axios from 'axios';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  passwordConfirm: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.passwordConfirm, {
  message: "Passwords don't match",
  path: ["passwordConfirm"],
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

export default function LoginPage() {
  const { login } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', passwordConfirm: '' }
  });

  const onLoginSubmit = async (data: LoginFormData) => {
    setApiError(null);
    setLoading(true);
    try {
      const res = await api.post('/auth/login/', data);
      login(res.data.access, res.data.refresh);
    } catch (err: any) {
      if (axios.isAxiosError(err) && err.response) {
        const msgs = Object.values(err.response.data).flat().join(', ');
        setApiError(msgs || 'Invalid credentials');
      } else {
        setApiError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  const onRegisterSubmit = async (data: RegisterFormData) => {
    setApiError(null);
    setLoading(true);
    try {
      await api.post('/auth/register/', { 
        email: data.email, 
        password: data.password, 
        password_confirm: data.passwordConfirm 
      });
      const res = await api.post('/auth/login/', { email: data.email, password: data.password });
      login(res.data.access, res.data.refresh);
    } catch (err: any) {
      if (axios.isAxiosError(err) && err.response) {
        const msgs = Object.values(err.response.data).flat().join(', ');
        setApiError(msgs || 'Registration failed');
      } else {
        setApiError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (mode: 'login' | 'register') => {
    setIsLoginMode(mode === 'login');
    setApiError(null);
    loginForm.reset();
    registerForm.reset();
  };

  const activeErrors = isLoginMode ? loginForm.formState.errors : registerForm.formState.errors;
  const hasErrors = Object.keys(activeErrors).length > 0 || apiError;

  return (
    <div className="flex-1 min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
      {/* Light animated abstract shapes */}
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-electric-violet/10 rounded-full blur-[100px] pointer-events-none animate-pulse mix-blend-multiply"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[700px] h-[700px] bg-teal-accent/10 rounded-full blur-[120px] pointer-events-none mix-blend-multiply" style={{ animation: 'pulse 5s infinite alternate' }}></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md relative z-10"
      >
        <div className="glass-panel rounded-[2rem] p-8 relative overflow-hidden">
          
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm border border-slate-100">
              <Zap className="w-6 h-6 text-electric-violet" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2 font-sans">
              Welcome Back
            </h1>
            <p className="text-slate-500 text-sm font-medium">
              TaskFlow & Annotations
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8 border border-slate-200 relative shadow-inner">
            <button 
              type="button"
              onClick={() => switchMode('login')}
              className={cn("flex-1 py-2.5 text-sm font-bold z-10 transition-colors", isLoginMode ? "text-electric-violet" : "text-slate-500 hover:text-slate-700")}
            >
              Log In
            </button>
            <button 
              type="button"
              onClick={() => switchMode('register')}
              className={cn("flex-1 py-2.5 text-sm font-bold z-10 transition-colors", !isLoginMode ? "text-electric-violet" : "text-slate-500 hover:text-slate-700")}
            >
              Sign Up
            </button>
            
            {/* Animated Highlight pill */}
            <motion.div 
              className="absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white rounded-xl shadow-sm border border-slate-200/60"
              initial={false}
              animate={{ left: isLoginMode ? '6px' : 'calc(50%)' }}
              transition={{ type: "spring", stiffness: 500, damping: 35 }}
            />
          </div>

          <motion.div
            animate={hasErrors ? "shake" : "idle"}
            variants={{
              shake: { x: [-4, 4, -4, 4, 0], transition: { duration: 0.4 } },
              idle: { x: 0 }
            }}
          >
            <AnimatePresence mode="wait">
              {apiError && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-100 flex items-start gap-3 shadow-sm"
                >
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-sm font-medium text-rose-700">{apiError}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <form 
              onSubmit={isLoginMode ? loginForm.handleSubmit(onLoginSubmit) : registerForm.handleSubmit(onRegisterSubmit)} 
              className="space-y-5"
            >
              <div className="relative group">
                <input 
                  type="email" 
                  {...(isLoginMode ? loginForm.register('email') : registerForm.register('email'))}
                  className="w-full px-4 py-4 pt-6 rounded-2xl border border-slate-200 bg-white/50 text-slate-900 focus:outline-none focus:border-electric-violet/50 focus:bg-white focus:ring-4 focus:ring-electric-violet/10 transition-all peer font-medium shadow-sm"
                  placeholder=" "
                />
                <label className="absolute left-4 top-4 text-slate-400 text-sm font-medium transition-all peer-focus:text-[11px] peer-focus:top-2 peer-focus:text-electric-violet peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:top-2 pointer-events-none uppercase tracking-wider">
                  Email Address
                </label>
                {activeErrors.email && (
                  <p className="text-xs font-semibold text-rose-500 mt-2 ml-1">{activeErrors.email.message as string}</p>
                )}
              </div>

              <div className="relative group">
                <input 
                  type="password" 
                  {...(isLoginMode ? loginForm.register('password') : registerForm.register('password'))}
                  className="w-full px-4 py-4 pt-6 rounded-2xl border border-slate-200 bg-white/50 text-slate-900 focus:outline-none focus:border-electric-violet/50 focus:bg-white focus:ring-4 focus:ring-electric-violet/10 transition-all peer font-medium shadow-sm"
                  placeholder=" "
                />
                <label className="absolute left-4 top-4 text-slate-400 text-sm font-medium transition-all peer-focus:text-[11px] peer-focus:top-2 peer-focus:text-electric-violet peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:top-2 pointer-events-none uppercase tracking-wider">
                  Password
                </label>
                {activeErrors.password && (
                  <p className="text-xs font-semibold text-rose-500 mt-2 ml-1">{activeErrors.password.message as string}</p>
                )}
              </div>

              <AnimatePresence>
                {!isLoginMode && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="relative group overflow-hidden"
                  >
                    <div className="pt-1 pb-1">
                      <input 
                        type="password" 
                        {...registerForm.register('passwordConfirm')}
                        className="w-full px-4 py-4 pt-6 rounded-2xl border border-slate-200 bg-white/50 text-slate-900 focus:outline-none focus:border-electric-violet/50 focus:bg-white focus:ring-4 focus:ring-electric-violet/10 transition-all peer font-medium shadow-sm"
                        placeholder=" "
                      />
                      <label className="absolute left-4 top-5 text-slate-400 text-sm font-medium transition-all peer-focus:text-[11px] peer-focus:top-3 peer-focus:text-electric-violet peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:top-3 pointer-events-none uppercase tracking-wider">
                        Confirm Password
                      </label>
                      {registerForm.formState.errors.passwordConfirm && (
                        <p className="text-xs font-semibold text-rose-500 mt-2 ml-1">{registerForm.formState.errors.passwordConfirm.message}</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="pt-4">
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 px-4 bg-electric-violet text-white hover:bg-electric-violet-light rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed shadow-[0_8px_20px_rgba(124,58,237,0.25)]"
                >
                  {loading ? 'Authenticating...' : (isLoginMode ? 'Sign In' : 'Create Account')}
                  {!loading && <ChevronRight className="w-5 h-5" />}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
