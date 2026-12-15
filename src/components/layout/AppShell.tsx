import { useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { MobileDrawer } from './MobileDrawer';
import { SidebarNav } from './SidebarNav';
import { TopNav } from './TopNav';

export function AppShell() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="relative flex min-h-screen bg-[#F4F6F9] text-[#0F172A]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-36 right-[-6%] h-[440px] w-[440px] rounded-full bg-[#3B82F6]/[0.07] blur-3xl" />
        <div className="absolute bottom-[-10%] left-[12%] h-[380px] w-[380px] rounded-full bg-[#6366F1]/[0.06] blur-3xl" />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#1E3A8A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <SidebarNav />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col lg:pl-64">
        <TopNav
          isDrawerOpen={isDrawerOpen}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          menuButtonRef={menuButtonRef}
        />

        <MobileDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          triggerRef={menuButtonRef}
        />

        <main id="main-content" className="flex-1 min-w-0">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
}
