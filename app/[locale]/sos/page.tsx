import { Section } from '@astryxdesign/core/Section';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { Metadata } from 'next';

import { ReportForm } from '@/components/ReportForm';
import { SplitArt, SplitText } from '@/components/Split';
import { canSendMail } from '@/lib/email';
import { pageMetadata } from '@/lib/metadata';
import { reportLimits } from '@/lib/reports';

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
 * report form; the promise that a report stays private sits beside it (a
 * form row: 5:7 on desktop, stacked below it).
 * The page wears the SOS accent (AudienceTheme, by URL).
 */
export default async function ReportPage() {
  const { sos, components } = await getDictionary();
  const { reportForm: form, fileUpload, contactForm } = components;

  return (
    <VStack as="article">
      <Section variant="split-form">
        <SplitText>
          <Heading level={1}>{sos['hero-title']}</Heading>
          <Text as="p">{sos['hero-subtitle']}</Text>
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
            messages={{
              title: sos['form-title'],
              descriptionLabel: form.descriptionLabel,
              descriptionPlaceholder: form.descriptionPlaceholder,
              descriptionRequired: form.descriptionRequired,
              descriptionTooLong: contactForm.messageMaxError,
              filesLabel: fileUpload.label,
              filesButton: fileUpload.button,
              filesLimits: fileUpload.limits,
              filesRemove: fileUpload.remove,
              contactHeader: form.contactInfoHeader,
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
