import { Card } from '@astryxdesign/core/Card';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { VStack } from '@astryxdesign/core/VStack';
import { EnvelopeSimpleIcon, PhoneIcon } from '@phosphor-icons/react/dist/ssr';

export type Contact = {
  name: string;
  /** The name links here when there is one: the contact's own site or page. */
  href?: string;
  phone?: string;
  email?: string;
};

/** A number as a tel: link wants it, without the spaces it is written with. */
const tel = (phone: string) => `tel:${phone.replace(/\s/g, '')}`;

const external = (href: string) => /^https?:/.test(href);

/**
 * Whom to contact, as one sheet of rows split by hairlines (Card
 * `sheet-rows`, the sheet of the report links): a name, linked when it has
 * a site, and under it the ways to reach them, each behind its glyph. The
 * glyph is decorative; the hidden label says what the number or address is.
 * A list, not steps: the order is the client's, not a sequence to follow.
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
            {contact.href ? (
              <Link
                href={contact.href}
                weight="semibold"
                type="large"
                isStandalone
                {...(external(contact.href)
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                {contact.name}
              </Link>
            ) : (
              <Text type="large" weight="semibold" as="p">
                {contact.name}
              </Text>
            )}
            {contact.phone || contact.email ? (
              // Wide apart side by side, close when they wrap.
              <HStack gap={6} wrap="wrap" style={{ rowGap: 'var(--spacing-2)' }}>
                {contact.phone ? (
                  <Way icon={<PhoneIcon aria-hidden size="1.25em" />}>
                    <VisuallyHidden>{labels.phone}: </VisuallyHidden>
                    <Link href={tel(contact.phone)}>{contact.phone}</Link>
                  </Way>
                ) : null}
                {contact.email ? (
                  <Way icon={<EnvelopeSimpleIcon aria-hidden size="1.25em" />}>
                    <VisuallyHidden>{labels.email}: </VisuallyHidden>
                    <Link href={`mailto:${contact.email}`}>{contact.email}</Link>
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

/** One way to reach a contact: its glyph, then the link. */
function Way({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <HStack gap={2} vAlign="center">
      <HStack style={{ flex: 'none', color: 'var(--color-icon-secondary)' }}>{icon}</HStack>
      <Text>{children}</Text>
    </HStack>
  );
}
