import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Package, ShoppingBag, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCartStore } from '@/features/cart/cartStore';
import { useCategories } from '@/features/storefront/api/useCategories';
import { useDir } from '@/shared/hooks/useDir';
import { BrandLogo } from '@/shared/components/ui/BrandLogo';
import { cn } from '@/shared/components/ui/cn';
import { LanguageToggle } from './LanguageToggle';

/** Small-caps, wide-tracked nav link — the whole header is this one type size. */
const NAV_LINK =
  'text-[11px] font-bold uppercase tracking-[0.12em] transition-opacity hover:opacity-55';

export function Header() {
  const { t } = useTranslation();
  const { lang, isRtl } = useDir();
  const { pathname, search } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const { data: categories = [] } = useCategories();

  const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const headerCategories = categories.filter((c) => c.show_in_header !== false);
  const slideOffset = isRtl ? '100%' : '-100%';

  const closeDrawerCleanly = () => {
    document.body.style.overflow = '';
    setMobileOpen(false);
  };

  useEffect(() => {
    document.body.style.overflow = '';
    setMobileOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawerCleanly();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const mobileDrawer = (
    <AnimatePresence>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawerCleanly}
            className="fixed inset-0 bg-[#000000]/45"
          />
          <motion.nav
            initial={{ x: slideOffset }}
            animate={{ x: 0 }}
            exit={{ x: slideOffset }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-dvh w-72 max-w-[82vw] flex-col overflow-y-auto bg-white p-5 text-[#1C1C1C]"
          >
            <div className="mb-6 flex items-center justify-between border-b border-[#E5E5E5] pb-4">
              <BrandLogo variant="light-bg" className="h-7 w-auto" />
              <button
                type="button"
                onClick={closeDrawerCleanly}
                aria-label="Close menu"
                className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#1C1C1C] hover:opacity-55"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex flex-col">
              <NavLink to="/" end onClick={closeDrawerCleanly} className="border-b border-[#E5E5E5] py-3.5 text-[11px] font-bold uppercase tracking-[0.12em]">
                {t('nav.home')}
              </NavLink>
              <NavLink to="/shop" onClick={closeDrawerCleanly} className="border-b border-[#E5E5E5] py-3.5 text-[11px] font-bold uppercase tracking-[0.12em]">
                {t('nav.shop')}
              </NavLink>
              {headerCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.slug}`}
                  onClick={closeDrawerCleanly}
                  className="border-b border-[#E5E5E5] py-3.5 text-[11px] font-bold uppercase tracking-[0.12em]"
                >
                  {lang === 'ar' ? cat.name_ar : cat.name_en}
                </Link>
              ))}
              <NavLink to="/track" onClick={closeDrawerCleanly} className="border-b border-[#E5E5E5] py-3.5 text-[11px] font-bold uppercase tracking-[0.12em]">
                {t('nav.track')}
              </NavLink>
            </div>
          </motion.nav>
        </div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E5E5E5] bg-white text-[#1C1C1C]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Leading: burger (mobile) + wordmark */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-11 w-11 cursor-pointer items-center justify-center text-[#1C1C1C] hover:opacity-55 lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>

            <Link to="/" aria-label="أثر" className="flex items-center py-1">
              <BrandLogo variant="light-bg" className="h-7 w-auto sm:h-8" />
            </Link>
          </div>

          {/* Centred nav */}
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 lg:flex">
            <NavLink
              to="/"
              end
              className={({ isActive }) => cn(NAV_LINK, isActive && 'underline underline-offset-[6px]')}
            >
              {t('nav.home')}
            </NavLink>
            <NavLink
              to="/shop"
              className={({ isActive }) =>
                cn(NAV_LINK, isActive && !search && 'underline underline-offset-[6px]')
              }
            >
              {t('nav.shop')}
            </NavLink>
            {headerCategories.map((cat) => (
              <Link key={cat.id} to={`/shop?category=${cat.slug}`} className={NAV_LINK}>
                {lang === 'ar' ? cat.name_ar : cat.name_en}
              </Link>
            ))}
          </nav>

          {/* Trailing: track, language, cart */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Link to="/track" className={cn(NAV_LINK, 'hidden items-center gap-1.5 sm:inline-flex')}>
              <Package className="h-4 w-4" strokeWidth={1.5} />
              <span className="hidden md:inline">{t('nav.track')}</span>
            </Link>

            <LanguageToggle />

            <button
              type="button"
              onClick={openDrawer}
              aria-label={t('nav.cart')}
              className="relative flex h-11 w-11 cursor-pointer items-center justify-center text-[#1C1C1C] transition-opacity hover:opacity-55"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
              <motion.span
                key={totalCount}
                initial={{ scale: 1.35 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="absolute -top-0.5 end-0 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1C1C1C] px-1 text-[10px] font-bold text-white tabular-nums"
              >
                {totalCount}
              </motion.span>
            </button>
          </div>
        </div>
      </header>
      {typeof document !== 'undefined' && createPortal(mobileDrawer, document.body)}
    </>
  );
}
