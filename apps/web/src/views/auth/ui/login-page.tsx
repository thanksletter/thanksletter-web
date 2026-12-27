'use client';

import { AppShell, Topbar } from '@/widgets/app-shell';

import { useLogin } from '../model/use-login';
import { LoginHero } from './login-hero/login-hero';

export function LoginPage() {
  const login = useLogin();
  return (
    <AppShell hideLogin topbar={<Topbar title="" />}>
      <LoginHero onStartKakao={login.startKakao} onStartGoogle={login.startGoogle} />
    </AppShell>
  );
}
