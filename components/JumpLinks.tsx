import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';

/**
 * The way to each part of a long page, under its title: one link per
 * section, named as the section is. A `nav` of its own, so a screen reader
 * can list it ("On this page").
 */
export function JumpLinks({
  label,
  links,
}: {
  label: string;
  /** `id` is the section's id, without the #. */
  links: { id: string; label: string }[];
}) {
  return (
    <HStack as="nav" aria-label={label} gap={2} wrap="wrap">
      {links.map((link) => (
        <Button key={link.id} variant="secondary" href={`#${link.id}`} label={link.label} />
      ))}
    </HStack>
  );
}
