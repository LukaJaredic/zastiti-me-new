import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Section } from '@astryxdesign/core/Section';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Fragment, type ReactNode } from 'react';

import { ContactForm } from '@/components/ContactForm';
import { SplitArt, SplitText } from '@/components/Split';
import { canSendMail } from '@/lib/email';
import { pageMetadata } from '@/lib/metadata';
import { sentenceCase } from '@/lib/text';

import { getDictionary, getLocale } from '../dictionaries';
import { sendContactMessage } from './actions';

export async function generateMetadata(): Promise<Metadata> {
  const { metadata, components } = await getDictionary();
  return pageMetadata({
    locale: await getLocale(),
    path: '/kontakt',
    title: metadata['contact-title'],
    description: metadata['contact-description'],
    siteName: components.header.siteName,
  });
}

const icon = (name: string) => `/images/contact/${name}.webp`;

/**
 * One way to reach the team: a cut-paper icon (240px square, in
 * public/images/contact/) beside its link. The icon is decorative and
 * comes after the link in the markup; `order` draws it first, as in
 * IconList.
 */
function Way({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <HStack as="li" gap={6} vAlign="center">
      {children}
      <Image src={icon} alt="" width={56} height={56} style={{ flex: 'none', order: -1 }} />
    </HStack>
  );
}

/**
 * Kontakt: how to reach the team beside the form that writes to it (a
 * form row: 5:7 on desktop, stacked below it, so the form is never squeezed
 * into half a tablet).
 * Each way is a link: the phone calls, the address opens the map. The
 * organisation's register and bank numbers live here, not in the footer,
 * as a note under a fold.
 */
export default async function ContactPage() {
  const { contact, components } = await getDictionary();
  const form = components.contactForm;

  const register = [
    { label: contact.regNumberLabel, value: contact.regNumberValue },
    { label: contact.pibLabel, value: contact.pibValue },
    { label: contact.accountLabel, value: contact.accountValue, note: contact.accountBank },
  ];

  return (
    <VStack as="article">
      <Section variant="split-form">
        <SplitText>
          <Heading level={1}>{sentenceCase(contact.heroTitle)}</Heading>
          <VStack as="address" paddingBlockStart={2} style={{ fontStyle: 'normal' }}>
            <VStack as="ul" gap={6} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              <Way icon={icon('telefon')}>
                <Link href={`tel:${contact.phoneValue}`} weight="semibold" isStandalone>
                  {contact.phoneValueFormatted}
                </Link>
              </Way>
              <Way icon={icon('email')}>
                <Link href={`mailto:${contact.emailValue}`} weight="semibold" isStandalone>
                  {contact.emailValue}
                </Link>
              </Way>
              <Way icon={icon('adresa')}>
                <Link
                  href={contact.mapHref}
                  weight="semibold"
                  isStandalone
                  // A new tab, so a half-written message isn't lost; without
                  // the "leaves the site" icon, which crowded the address.
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {contact.addressLine1}
                  <br />
                  {contact.addressLine2}
                </Link>
              </Way>
            </VStack>
          </VStack>
          <VStack gap={5} paddingBlockStart={4}>
            <Divider variant="fold" />
            <VStack
              as="dl"
              style={{
                margin: 0,
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0, 1fr)',
                columnGap: 'var(--spacing-4)',
                rowGap: 'var(--spacing-1)',
              }}
            >
              {register.map(({ label, value, note }) => (
                <Fragment key={label}>
                  <VStack as="dt">
                    <Text type="supporting" color="secondary">
                      {label}
                    </Text>
                  </VStack>
                  <VStack as="dd" style={{ margin: 0 }}>
                    <Text type="supporting">{value}</Text>
                    {note ? (
                      <Text type="supporting" color="secondary">
                        {note}
                      </Text>
                    ) : null}
                  </VStack>
                </Fragment>
              ))}
            </VStack>
          </VStack>
        </SplitText>
        <SplitArt>
          <ContactForm
            action={sendContactMessage}
            isOpen={canSendMail()}
            messages={{
              title: sentenceCase(form.title),
              description: form.description,
              nameLabel: sentenceCase(form.nameLabel),
              namePlaceholder: form.namePlaceholder,
              emailLabel: sentenceCase(form.emailLabel),
              emailPlaceholder: form.emailPlaceholder,
              messageLabel: form.messageLabel,
              messagePlaceholder: form.messagePlaceholder,
              submitButton: form.submitButton,
              alert: form.alert,
              nameMinError: form.nameMinError,
              nameMaxError: form.nameMaxError,
              emailInvalidError: form.emailInvalidError,
              messageMinError: form.messageMinError,
              messageMaxError: form.messageMaxError,
              success: form.submitSuccessToast,
              failure: form.submitErrorToast,
            }}
          />
        </SplitArt>
      </Section>
    </VStack>
  );
}
