import { PageHeader } from '../components/PageHeader';
import { Icon } from '../components/Icon';
import { useI18n, type Locale, type LocalePreference } from '../i18n';
import { useTheme, type ThemePreference } from '../lib/theme';

const LANGUAGE_NAMES: Record<Locale, string> = { en: 'English', ru: 'Русский' };

export function SettingsPage() {
  const { t, preference, setPreference } = useI18n();
  const theme = useTheme();

  const languages: { value: LocalePreference; label: string }[] = [
    { value: null, label: t('settings.language.system') },
    { value: 'en', label: LANGUAGE_NAMES.en },
    { value: 'ru', label: LANGUAGE_NAMES.ru },
  ];
  const themes: { value: ThemePreference; label: string; icon?: 'sun' | 'moon' }[] = [
    { value: 'system', label: t('settings.theme.system') },
    { value: 'light', label: t('settings.theme.light'), icon: 'sun' },
    { value: 'dark', label: t('settings.theme.dark'), icon: 'moon' },
  ];

  return (
    <div className="page page-narrow">
      <PageHeader title={t('settings.title')} />

      <section className="settings-group" aria-labelledby="set-lang">
        <h2 id="set-lang" className="section-label">{t('settings.language')}</h2>
        <div className="radio-list" role="radiogroup" aria-labelledby="set-lang">
          {languages.map((l) => (
            <button
              key={l.label}
              type="button"
              role="radio"
              aria-checked={preference === l.value}
              className="radio-row"
              onClick={() => setPreference(l.value)}
            >
              <span>{l.label}</span>
              {preference === l.value && <Icon name="check" />}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-group" aria-labelledby="set-theme">
        <h2 id="set-theme" className="section-label">{t('settings.theme')}</h2>
        <div className="radio-list" role="radiogroup" aria-labelledby="set-theme">
          {themes.map((o) => (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={theme.preference === o.value}
              className="radio-row"
              onClick={() => theme.setPreference(o.value)}
            >
              <span className="radio-row-label">
                {o.icon && <Icon name={o.icon} size={18} />}
                {o.label}
              </span>
              {theme.preference === o.value && <Icon name="check" />}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-group">
        <h2 className="section-label">{t('settings.about')}</h2>
        <p className="muted">{t('settings.about.text')}</p>
        <p className="muted small">{t('settings.photos')}</p>
      </section>
    </div>
  );
}
