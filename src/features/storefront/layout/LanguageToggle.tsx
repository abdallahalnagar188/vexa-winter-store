import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDir } from '@/shared/hooks/useDir';

export function LanguageToggle() {
  const { i18n } = useTranslation();
  const { lang } = useDir();

  const toggle = () => {
    void i18n.changeLanguage(lang === 'ar' ? 'en' : 'ar');
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle language"
      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 px-2 text-[11px] font-bold uppercase tracking-widest text-[#1C1C1C] transition-opacity hover:opacity-60"
    >
      <Globe className="h-4 w-4" strokeWidth={1.5} />
      <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
    </button>
  );
}
