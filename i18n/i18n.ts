import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import en from './locales/en.json';
import pt from './locales/pt.json';
import ru from './locales/ru.json';

// Create locales directory if it doesn't exist
const resources = {
  en: {
    translation: en
  },
  pt: {
    translation: pt
  },
  ru: {
    translation: ru
  }
};

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: 'en', // default language
    fallbackLng: 'en', // fallback language
    interpolation: {
      escapeValue: false // react already safes from xss
    },
    debug: true // Set to false in production
  });

export default i18n;