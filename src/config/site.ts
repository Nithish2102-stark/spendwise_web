export const siteConfig = {
  name: 'SpendWise',
  browserTitle: 'SpendWise - Your money. Your clarity.',
  tagline: 'Take control. Spend wisely.',
  description:
    'A calmer, clearer way to track expenses, plan budgets and understand your spending.',
  url: import.meta.env.VITE_SITE_URL?.replace(/\/+$/, '') ?? '',
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '') ?? '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '',
  contactEmail: 'asnithish125@gmail.com',
  socialLinks: {
    instagram: import.meta.env.VITE_SOCIAL_INSTAGRAM_URL?.trim() ?? '',
    linkedin: import.meta.env.VITE_SOCIAL_LINKEDIN_URL?.trim() ?? '',
    x: import.meta.env.VITE_SOCIAL_X_URL?.trim() ?? '',
  },
  app: {
    apkUrl: 'https://github.com/Nithish2102-stark/spend-wise_app/releases/download/v1.0.2/SpendWise-Android.apk',
    version: import.meta.env.VITE_ANDROID_APP_VERSION?.trim() ?? '',
    fileSize: import.meta.env.VITE_ANDROID_APK_FILE_SIZE?.trim() ?? '',
    minimumAndroid: import.meta.env.VITE_MINIMUM_ANDROID_VERSION?.trim() ?? '',
  },
} as const

export const illustrativeDataLabel = 'Illustrative sample data'
