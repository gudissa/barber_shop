"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import en from '../locales/en.json';
import am from '../locales/am.json';

type Translations = typeof en;

interface LanguageContextType {
    language: 'en' | 'am';
    setLanguage: (lang: 'en' | 'am') => void;
    t: (path: string) => string;
}

const translations: Record<'en' | 'am', Translations> = { en, am };

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguageState] = useState<'en' | 'am'>('en');

    useEffect(() => {
        const storedLang = localStorage.getItem('language') as 'en' | 'am';
        if (storedLang && (storedLang === 'en' || storedLang === 'am')) {
            setLanguageState(storedLang);
        }
    }, []);

    const setLanguage = (lang: 'en' | 'am') => {
        setLanguageState(lang);
        localStorage.setItem('language', lang);
    };

    const t = (path: string): string => {
        const keys = path.split('.');
        let current: any = translations[language];

        for (const key of keys) {
            if (current[key] === undefined) {
                console.warn(`Translation key not found: ${path}`);
                return path;
            }
            current = current[key];
        }

        return current;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
