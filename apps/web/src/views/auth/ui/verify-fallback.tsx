import { AppShell, Topbar } from '@/widgets/app-shell';

export function VerifyFallback() {
  return <AppShell topbar={<Topbar title="" />}>{null}</AppShell>;
}
