import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Section } from '@astryxdesign/core/Section';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { PhoneIcon } from '@phosphor-icons/react/dist/ssr';
import type { Metadata } from 'next';

import { GlossedText } from '@/components/GlossedText';
import { ReportForm } from '@/components/ReportForm';
import { SplitArt, SplitText } from '@/components/Split';
import { canSendMail } from '@/lib/email';
import { pageMetadata } from '@/lib/metadata';
import { reportLimits } from '@/lib/reports';
import { withoutMarks } from '@/lib/text';

import { getDictionary, getLocale } from '../dictionaries';
import { sendReport } from './actions';

export async function generateMetadata(): Promise<Metadata> {
  const { metadata, components } = await getDictionary();
  return pageMetadata({
    locale: await getLocale(),
    path: '/sos',
    title: metadata['sos-title'],
    description: metadata['sos-description'],
    siteName: components.header.siteName,
  });
}

/**
 * Prijavi nasilje: the page the header's SOS button leads to. One job, the
 * report form; the promise that a report stays private and the number to
 * call instead sit beside it (a form row: 5:7 on desktop, stacked below it).
 * The page wears the SOS accent (AudienceTheme, by URL).
 */
export default async function ReportPage() {
  const locale = await getLocale();
  const { sos, contact, components } = await getDictionary();
  const { reportForm: form, fileUpload, contactForm } = components;

  return (
    <VStack as="article">
      <Section variant="split-form">
        <SplitText sticky>
          <Heading level={1}>{sos['hero-title']}</Heading>
          <Text as="p">{sos['hero-subtitle']}</Text>
          <Text as="p" color="secondary">
            {sos['call-intro']}
          </Text>
          <HStack>
            <Button
              href={`tel:${contact.phoneValue}`}
              size="lg"
              label={sos['call-button']}
              // The SSR build of the icon: a server page can't hand a
              // component to Astryx's client Icon. In the page's accent, as
              // the form's own icons are.
              icon={<PhoneIcon aria-hidden size="1.25em" color="var(--color-icon-accent)" />}
            />
          </HStack>
        </SplitText>
        <SplitArt>
          <ReportForm
            action={sendReport}
            isOpen={canSendMail()}
            limits={{
              files: reportLimits.files,
              fileBytes: reportLimits.fileBytes,
              fileTypes: reportLimits.fileTypes,
            }}
            // Its key words are stressed here, on the server: the form gets
            // the finished text.
            consentLabel={<GlossedText text={form.consentLabel} locale={locale} />}
            messages={{
              title: sos['form-title'],
              intro: form.intro,
              emptyError: form.emptyError,
              chooseAll: form.chooseAll,
              typesLabel: form.typesLabel,
              platformsLabel: form.platformsLabel,
              descriptionLabel: form.descriptionLabel,
              descriptionPlaceholder: form.descriptionPlaceholder,
              descriptionTooLong: contactForm.messageMaxError,
              filesLabel: fileUpload.label,
              filesButton: fileUpload.button,
              filesLimits: fileUpload.limits,
              filesRemove: fileUpload.remove,
              detailsLabel: form.detailsLabel,
              whoLabel: form.whoLabel,
              victimNameLabel: form.victimNameLabel,
              victimNamePlaceholder: form.victimNamePlaceholder,
              victimAgeLabel: form.victimAgeLabel,
              victimAgePlaceholder: form.victimAgePlaceholder,
              victimSchoolLabel: form.victimSchoolLabel,
              victimSchoolPlaceholder: form.victimSchoolPlaceholder,
              ownAgeLabel: form.ownAgeLabel,
              ownSchoolLabel: form.ownSchoolLabel,
              perpetratorLabel: form.perpetratorLabel,
              perpetratorNameLabel: form.perpetratorNameLabel,
              perpetratorNamePlaceholder: form.perpetratorNamePlaceholder,
              whenLabel: form.whenLabel,
              frequencyLabel: form.frequencyLabel,
              options: form.options,
              contactHeader: form.contactInfoHeader,
              anonymousNotice: form.anonymousNotice,
              contactNotice: form.contactNotice,
              consentLabel: withoutMarks(form.consentLabel),
              consentError: form.consentError,
              emergencyNotice: form.emergencyNotice,
              anonymousLabel: form.anonymousOption.anonymousLabel,
              contactLabel: form.anonymousOption.contactLabel,
              nameLabel: form.nameLabel,
              namePlaceholder: form.namePlaceholder,
              emailLabel: form.emailLabel,
              emailPlaceholder: form.emailPlaceholder,
              emailInvalidError: contactForm.emailInvalidError,
              phoneLabel: form.phoneLabel,
              phonePlaceholder: form.phonePlaceholder,
              submitButton: form.submitButton,
              alert: contactForm.alert,
              success: form.submitSuccessToast,
              failure: form.submitErrorToast,
            }}
          />
        </SplitArt>
      </Section>
    </VStack>
  );
}
