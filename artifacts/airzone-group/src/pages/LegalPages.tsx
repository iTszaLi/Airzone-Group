import { Fragment, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { PrivacyChoicesButton } from '@/analytics/ConsentUi';
import { Layout } from '@/components/layout/Layout';
import { PageHero } from '@/components/ui-kit/Primitives';
import { privacyAr, privacyEn, termsAr, termsEn, type LegalSection } from '@/config/legal-content';
import { Link, useLocale } from '@/site/locale';

export function Privacy() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  return <Legal title={ar ? 'إشعار الخصوصية' : 'Privacy notice'} label={ar ? 'الخصوصية' : 'Privacy'} sections={ar ? privacyAr : privacyEn}><PrivacyChoicesButton locale={locale}/></Legal>;
}
export function Terms() {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  return <Legal title={ar ? 'شروط الاستخدام' : 'Terms of use'} label={ar ? 'الشروط' : 'Terms'} sections={ar ? termsAr : termsEn}/>;
}
function Legal({ title, label, sections, children }: { title: string; label: string; sections: LegalSection[]; children?: ReactNode }) {
  const { locale } = useLocale();
  const ar = locale === 'ar';
  return <Layout closingCta={false}>
    <PageHero compact eyebrow={label} title={title} intro={ar ? 'معلومات الموقع' : 'Website information'}
      crumbs={[{ href: '/', label: ar ? 'الرئيسية' : 'Home' }, { label: title }]} />
    <section className="az-section-tight"><div className="az-container az-prose">
      {sections.map(s => <Fragment key={s.title}><h2>{s.title}</h2>{s.body.map(p => <p key={p}>{p}</p>)}</Fragment>)}
      {children}
      <div className="az-inline-actions"><Link href="/contact" className="az-text-link">{ar ? 'تواصل مع مجموعة إيرزون' : 'Contact Airzone Group'}<ArrowRight size={16} aria-hidden="true" className="az-flip" /></Link></div>
    </div></section>
  </Layout>;
}
