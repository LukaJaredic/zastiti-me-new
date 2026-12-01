import { Card } from '@astryxdesign/core/Card';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Heading } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { VStack } from '@astryxdesign/core/VStack';
import { EnvelopeSimpleIcon, PhoneIcon } from '@phosphor-icons/react/dist/ssr';
import type { ReactNode } from 'react';

export type Contact = {
  name: string;
  /** The heading links here when there is one: the contact's site or page. */
  href?: string;
  phone?: string;
  email?: string;
};

/** A number as a tel: link wants it, without the spaces it is written with. */
const tel = (phone: string) => `tel:${phone.replace(/\s/g, '')}`;

const newTab = (href: string) =>
  /^https?:/.test(href) ? ({ target: '_blank', rel: 'noopener noreferrer' } as const) : {};

/**
 * Whom to contact, as one sheet of rows split by hairlines (Card
 * `sheet-rows`, the sheet of the report links). Every row has the same
 * shape: the name as a heading, linked to the contact's site when there is
 * one, and under it the phone and the email, each a link whose glyph is
 * part of it, so the whole thing is the target. The glyph is decorative;
 * the hidden label says what the number or address is. A list, not steps:
 * the order is the client's, not a sequence to follow.
 */
export function ContactList({
  contacts,
  labels,
}: {
  contacts: Contact[];
  labels: { phone: string; email: string };
}) {
  return (
    <Card variant="sheet-rows" padding={0}>
      <VStack as="ul" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {contacts.map((contact, i) => (
          <VStack
            as="li"
            key={contact.name}
            gap={2}
            padding={5}
            style={i > 0 ? { boxShadow: 'inset 0 1px 0 var(--color-border)' } : undefined}
          >
            <Heading level={3}>
              {contact.href ? (
                <Link
                  href={contact.href}
                  type="inherit"
                  weight="semibold"
                  {...newTab(contact.href)}
                >
                  {contact.name}
                </Link>
              ) : (
                contact.name
              )}
            </Heading>
            {contact.phone || contact.email ? (
              // Wide apart side by side, close when they wrap.
              <HStack gap={6} wrap="wrap" style={{ rowGap: 'var(--spacing-2)' }}>
                {contact.phone ? (
                  <Way
                    href={tel(contact.phone)}
                    icon={<PhoneIcon aria-hidden size="1.25em" />}
                    label={labels.phone}
                  >
                    {contact.phone}
                  </Way>
                ) : null}
                {contact.email ? (
                  <Way
                    href={`mailto:${contact.email}`}
                    icon={<EnvelopeSimpleIcon aria-hidden size="1.25em" />}
                    label={labels.email}
                  >
                    {contact.email}
                  </Way>
                ) : null}
              </HStack>
            ) : null}
          </VStack>
        ))}
      </VStack>
    </Card>
  );
}

/** One way to reach a contact: a link holding its glyph and its text. */
function Way({
  href,
  icon,
  label,
  children,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} isStandalone>
      <HStack as="span" gap={2} vAlign="center">
        <HStack as="span" style={{ flex: 'none' }}>
          {icon}
        </HStack>
        <VisuallyHidden>{label}: </VisuallyHidden>
        {children}
      </HStack>
    </Link>
  );
}
