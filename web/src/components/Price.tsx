import type { Price as PriceModel } from '../api/types';
import { useI18n } from '../i18n';
import { formatPrice } from '../lib/format';

/** A price in its own currency, or "Price on request". */
export function PriceText({ price }: { price: PriceModel | null }) {
  const { locale, t } = useI18n();
  return <>{price ? formatPrice(price, locale, t) : t('price.onRequest')}</>;
}
