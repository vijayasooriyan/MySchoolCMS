import { createContext, useContext, useMemo, useState } from 'react';

const LanguageContext = createContext(null);
export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('cms_language') || 'en');
  const changeLanguage = (value) => {
    localStorage.setItem('cms_language', value);
    setLang(value);
  };
  const value = useMemo(() => ({ lang, changeLanguage }), [lang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export const useLanguage = () => useContext(LanguageContext);
