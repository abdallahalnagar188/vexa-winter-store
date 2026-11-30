import { NavLink } from 'react-router-dom';
import {
  FolderTree,
  LayoutDashboard,
  LayoutTemplate,
  Package,
  Percent,
  Settings,
  ShoppingCart,
  Truck,
  ExternalLink,
} from 'lucide-react';
import { useAdminOrders } from '@/features/admin/api/useAdminOrders';
import { BrandLogo } from '@/shared/components/ui/BrandLogo';
import { cn } from '@/shared/components/ui/cn';

const NAV_ITEMS = [
  { to: '/admin', label: 'نظرة عامة', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'الطلبات', icon: ShoppingCart, badge: true },
  { to: '/admin/products', label: 'المنتجات', icon: Package },
  { to: '/admin/categories', label: 'الأقسام', icon: FolderTree },
  { to: '/admin/homepage', label: 'إدارة الرئيسية', icon: LayoutTemplate },
  { to: '/admin/discounts', label: 'خصومات الكميات', icon: Percent },
  { to: '/admin/shipping', label: 'شحن المحافظات', icon: Truck },
  { to: '/admin/settings', label: 'الإعدادات', icon: Settings },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { data: newOrders = [] } = useAdminOrders('new');

  return (
    <aside className="flex h-full w-64 flex-col bg-[#1C1C1C] p-4 text-[#FFFFFF]">
      <div className="mb-6 flex flex-col gap-1 px-2">
        <BrandLogo variant="dark-bg" className="h-7 w-auto self-start" />
        <p className="text-[11px] font-semibold text-[#F5F5F5]/70">إدارة المتجر</p>
      </div>

      <nav className="flex-1 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center justify-between rounded-none px-3.5 text-sm font-bold transition-colors',
                  isActive
                    ? 'bg-white text-[#1C1C1C]'
                    : 'text-white/70 hover:bg-white/10 hover:text-white',
                )
              }
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </span>
              {item.badge && newOrders.length > 0 && (
                <span className="rounded-none bg-white px-2 py-0.5 font-display text-xs font-extrabold text-[#1C1C1C]">
                  {newOrders.length}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex min-h-10 items-center justify-center gap-2 rounded-none border border-white/25 text-xs font-bold text-white hover:bg-white hover:text-[#1C1C1C]"
      >
        <ExternalLink className="h-3.5 w-3.5" />
        <span>عرض المتجر</span>
      </a>
    </aside>
  );
}
