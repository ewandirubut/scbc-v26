// Strings for the few client components mounted in the root layout (outside any page's I18nProvider).
// Kept small and separate so they can be bundled without shipping the page dictionaries.
import type { Lang } from './config';

type Key = 'consent' | 'privacy' | 'decline' | 'accept' | 'choices' | 'offline';
export const chrome: Record<Lang, Record<Key, string>> = {
  en: {
    consent: 'We use privacy-friendly, cookie-free analytics to count visits and improve the site, only if you agree.',
    privacy: 'Privacy policy', decline: 'Decline', accept: 'Accept', choices: 'Privacy choices',
    offline: 'You’re offline. Calculators still work; to contact us, call or try again when you’re back online.',
  },
  ta: {
    consent: 'நீங்கள் ஒப்புக்கொண்டால் மட்டும், வருகைகளை எண்ணவும் தளத்தை மேம்படுத்தவும் தனியுரிமைக்கு உகந்த, குக்கீ இல்லாத பகுப்பாய்வைப் பயன்படுத்துகிறோம்.',
    privacy: 'தனியுரிமைக் கொள்கை', decline: 'மறு', accept: 'ஏற்கிறேன்', choices: 'தனியுரிமைத் தேர்வுகள்',
    offline: 'நீங்கள் இணைப்பில் இல்லை. கணிப்பான்கள் தொடர்ந்து வேலை செய்யும்; எங்களைத் தொடர்புகொள்ள அழையுங்கள், அல்லது இணைப்பு வந்ததும் மீண்டும் முயலுங்கள்.',
  },
  si: {
    consent: 'ඔබ එකඟ වුවහොත් පමණක්, පිවිසුම් ගණන් කිරීමට සහ වෙබ් අඩවිය දියුණු කිරීමට අපි පෞද්ගලිකත්වයට හිතකර, කුකී රහිත විශ්ලේෂණ භාවිත කරමු.',
    privacy: 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය', decline: 'ප්‍රතික්ෂේප කරන්න', accept: 'එකඟයි', choices: 'පෞද්ගලිකත්ව තේරීම්',
    offline: 'ඔබ දැන් අන්තර්ජාලයට සම්බන්ධ නැත. ගණක තවමත් ක්‍රියා කරයි; අප හා සම්බන්ධ වීමට ඇමතුමක් ගන්න, නැතහොත් නැවත සම්බන්ධ වූ පසු උත්සාහ කරන්න.',
  },
  hi: {
    consent: 'केवल आपकी सहमति होने पर, हम विज़िट गिनने और साइट बेहतर बनाने के लिए निजता-अनुकूल, कुकी-रहित एनालिटिक्स का उपयोग करते हैं।',
    privacy: 'गोपनीयता नीति', decline: 'अस्वीकार करें', accept: 'स्वीकार करें', choices: 'गोपनीयता विकल्प',
    offline: 'आप ऑफ़लाइन हैं। कैलकुलेटर फिर भी काम करते हैं; हमसे संपर्क के लिए कॉल करें, या ऑनलाइन होने पर फिर से कोशिश करें।',
  },
  de: {
    consent: 'Nur mit Ihrer Zustimmung nutzen wir datenschutzfreundliche, cookiefreie Statistiken, um Besuche zu zählen und die Website zu verbessern.',
    privacy: 'Datenschutzerklärung', decline: 'Ablehnen', accept: 'Zustimmen', choices: 'Datenschutzeinstellungen',
    offline: 'Sie sind offline. Die Rechner funktionieren weiterhin; rufen Sie uns an oder versuchen Sie es erneut, sobald Sie wieder online sind.',
  },
  fr: {
    consent: 'Uniquement avec votre accord, nous utilisons une mesure d’audience respectueuse de la vie privée et sans cookies pour compter les visites et améliorer le site.',
    privacy: 'Politique de confidentialité', decline: 'Refuser', accept: 'Accepter', choices: 'Choix de confidentialité',
    offline: 'Vous êtes hors ligne. Les calculateurs fonctionnent toujours ; pour nous joindre, appelez-nous ou réessayez une fois reconnecté.',
  },
};
