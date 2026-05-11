import { A, useLocation } from '@solidjs/router';
import { BookOpenText, Compass, Home, ScrollText } from 'lucide-solid';

const navItems = [
  { href: '/', label: '首页', icon: Home },
  { href: '/personalities', label: '人格图鉴', icon: BookOpenText },
  { href: '/majors', label: '专业推荐', icon: Compass },
];

export function AppHeader() {
  const location = useLocation();
  const isActive = (href: string) => (href === '/' ? location.pathname === '/' : location.pathname.startsWith(href));

  return (
    <header class="site-header">
      <A href="/" class="brand-mark" aria-label="ABTI 首页">
        <span class="brand-logo">ABTI</span>
        <span class="brand-subtitle">抽象人格类型测试</span>
      </A>
      <nav class="desktop-nav" aria-label="主导航">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <A href={item.href} classList={{ active: isActive(item.href) }}>
              <Icon size={17} />
              {item.label}
            </A>
          );
        })}
      </nav>
      <A href="/result/latest" class="report-pill">
        <ScrollText size={17} />
        我的报告
      </A>
    </header>
  );
}
