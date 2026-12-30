import { Eye, EyeOff } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type { UserRole, UserSession } from '../types';
import { BrandIcon } from './BrandIcon';

interface LoginViewProps {
  onSignIn: (session: UserSession) => void;
  topicCount: number;
  studentCount: number;
  completedChecksCount: number;
}

export function LoginView({
  onSignIn,
  topicCount,
  studentCount,
  completedChecksCount,
}: LoginViewProps) {
  const [role, setRole] = useState<UserRole>('student');
  const [name, setName] = useState('Maya Patel');
  const [password, setPassword] = useState('study2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isStudent = role === 'student';

  function handleRoleChange(nextRole: UserRole) {
    setRole(nextRole);
    setError(null);
    if (nextRole === 'student') {
      setName('Maya Patel');
      setPassword('study2026');
    } else {
      setName('');
      setPassword('');
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPassword = password.trim();

    if (!trimmedName) {
      setError(`Please enter your ${isStudent ? 'student' : 'teacher'} name.`);
      return;
    }
    if (!trimmedPassword) {
      setError('Please enter your classroom password.');
      return;
    }

    if (role === 'teacher') {
      if (trimmedName.toLowerCase() !== 'nisha' || trimmedPassword !== 'Nisha@2027') {
        setError('Invalid teacher credentials. Enter authorized teacher name and password.');
        return;
      }
    }

    setError(null);
    onSignIn({
      name: role === 'teacher' ? 'Nisha' : trimmedName,
      role,
      signedInAt: new Date().toISOString(),
    });
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-light-surface text-light-on-surface">
      {/* Header matching Stitch design faithfully */}
      <header className="w-full border-b border-light-outline-variant bg-light-surface-container-lowest">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <BrandIcon size="sm" />
            <span className="font-headline text-[20px] leading-[26px] font-semibold text-light-on-surface whitespace-nowrap">
              Internal Check
            </span>
          </div>
          <span className="font-body text-label-sm font-semibold text-light-on-surface-variant whitespace-nowrap">
            Term 2
          </span>
        </div>
      </header>

      {/* Main Content — exact mobile stack, balanced 2-column academic split on desktop */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-12 lg:py-16 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
          {/* Left Hero Section */}
          <section className="lg:col-span-7 flex flex-col gap-3 lg:gap-5">
            <span
              role="status"
              className="self-start inline-flex items-center justify-center px-2 py-1 rounded-[4px] bg-light-secondary-container text-light-on-secondary-container"
            >
              <span className="font-body text-label-sm font-semibold">
                Reading-Based Study Check
              </span>
            </span>

            <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.5px] sm:text-[36px] sm:leading-[42px] lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.75px] font-bold text-light-on-surface text-balance max-w-xl">
              Only the prepared reach the top.
            </h1>

            <p className="font-body text-[14px] leading-[21px] sm:text-[16px] sm:leading-[25px] text-light-on-surface-variant text-pretty max-w-lg">
              Sign in with your name and password to play topic checks and view your rank.
            </p>

            {/* Desktop curriculum snapshot (hidden on mobile so mobile stays ultra-faithful to Stitch artifact) */}
            <div className="hidden lg:grid grid-cols-3 gap-6 pt-6 mt-4 border-t border-light-outline-variant max-w-lg">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[24px] leading-[28px] font-bold text-light-on-surface tabular-nums">
                  {topicCount}
                </span>
                <span className="text-[12px] text-light-on-surface-variant">
                  Reading Topics
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[24px] leading-[28px] font-bold text-light-on-surface tabular-nums">
                  {studentCount}
                </span>
                <span className="text-[12px] text-light-on-surface-variant">
                  Classmates Ranked
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[24px] leading-[28px] font-bold text-light-on-surface tabular-nums">
                  {completedChecksCount}
                </span>
                <span className="text-[12px] text-light-on-surface-variant">
                  Checks Completed
                </span>
              </div>
            </div>
          </section>

          {/* Right Login Card */}
          <div className="lg:col-span-5 w-full">
            <article className="flex flex-col gap-4 p-6 rounded-[6px] bg-light-surface-container-lowest border border-light-outline-variant">
              {/* Role Segmented Switcher */}
              <div
                className="grid grid-cols-2 gap-1 p-1 rounded-[8px] bg-light-surface-container-low border border-light-outline-variant"
                role="tablist"
                aria-label="Account role"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isStudent}
                  onClick={() => handleRoleChange('student')}
                  className={`min-h-[40px] py-2 px-2 rounded-[4px] font-body text-[12px] font-semibold transition-colors duration-100 whitespace-nowrap cursor-pointer ${
                    isStudent
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isStudent}
                  onClick={() => handleRoleChange('teacher')}
                  className={`min-h-[40px] py-2 px-2 rounded-[4px] font-body text-[12px] font-semibold transition-colors duration-100 whitespace-nowrap cursor-pointer ${
                    !isStudent
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Teacher
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                <label className="flex flex-col gap-1 w-full">
                  <span className="font-body text-[12px] font-semibold text-light-on-surface">
                    {isStudent ? 'Student Name' : 'Teacher Name'}
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={isStudent ? 'e.g. Maya Patel' : 'e.g. Ms. Elena Brooks'}
                    autoComplete="name"
                    className="w-full px-4 py-2 min-h-[44px] rounded-[4px] bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none font-body text-[14px]"
                  />
                </label>

                <div className="flex flex-col gap-1 w-full">
                  <label
                    htmlFor="login-password-input"
                    className="font-body text-[12px] font-semibold text-light-on-surface"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Enter password"
                      autoComplete="current-password"
                      className="w-full pl-4 pr-11 py-2 min-h-[44px] rounded-[4px] bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none font-body text-[14px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-0 top-0 h-full min-w-[44px] flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-[12px] font-semibold text-light-on-error-container bg-light-error-container px-3 py-2 rounded-[4px]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-2 min-h-[48px] rounded-[8px] bg-light-primary text-light-on-primary border border-light-primary hover:bg-light-primary-container transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary/40"
                >
                  <span className="font-body text-[14px] font-semibold whitespace-nowrap">
                    {isStudent ? 'Sign In to Play' : 'Sign In as Teacher'}
                  </span>
                </button>
              </form>
            </article>
          </div>
        </div>
      </main>

      {/* Footer matching Stitch design faithfully */}
      <footer className="w-full border-t border-light-outline-variant bg-light-surface-container-lowest px-4 py-4 text-center">
        <span className="font-body text-[12px] text-light-on-surface-variant">
          Internal Check · Classroom Study Game
        </span>
      </footer>
    </div>
  );
}
