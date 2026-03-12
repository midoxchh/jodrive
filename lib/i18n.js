export const messages = {
    en: {
        welcome: 'Welcome',
        pendingVerification: 'Your account is pending verification.'
    },
    fr: {
        welcome: 'Bienvenue',
        pendingVerification: 'Votre compte est en attente de verification.'
    },
    ar: {
        welcome: 'مرحبا',
        pendingVerification: 'حسابك قيد التحقق.'
    }
};
export function t(locale, key) {
    return messages[locale][key] ?? messages.en[key];
}
