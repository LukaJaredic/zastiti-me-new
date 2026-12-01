'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { FormLayout } from '@astryxdesign/core/FormLayout';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { Heading, Text } from '@astryxdesign/core/Text';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { PaperPlaneTiltIcon } from '@phosphor-icons/react';
import { useActionState, useState } from 'react';

import type { ContactErrors, ContactState } from '@/lib/reports';

export type ContactFormMessages = {
  title: string;
  description: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  submitButton: string;
  /** Shown while mail can't be sent at all. */
  alert: string;
  nameMinError: string;
  nameMaxError: string;
  emailInvalidError: string;
  messageMinError: string;
  messageMaxError: string;
  success: string;
  failure: string;
};

type FieldStatus = { type: 'error'; message: string } | undefined;

const failed = (message: string | undefined): FieldStatus =>
  message ? { type: 'error', message } : undefined;

/**
 * The three fields and what the visitor has typed. Kept apart from the form
 * so a delivered message can clear them: the form gives this a new `key`,
 * and a rejected one leaves every word in place.
 */
function Fields({
  messages,
  errors,
}: {
  messages: ContactFormMessages;
  errors: ContactErrors | undefined;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  return (
    <FormLayout>
      <TextInput
        label={messages.nameLabel}
        placeholder={messages.namePlaceholder}
        htmlName="name"
        value={name}
        onChange={setName}
        size="lg"
        width="100%"
        autoComplete="name"
        status={failed(
          errors?.name === 'min'
            ? messages.nameMinError
            : errors?.name === 'max'
              ? messages.nameMaxError
              : undefined,
        )}
        statusVariant="detached"
      />
      <TextInput
        type="email"
        label={messages.emailLabel}
        placeholder={messages.emailPlaceholder}
        htmlName="email"
        value={email}
        onChange={setEmail}
        size="lg"
        width="100%"
        autoComplete="email"
        autoCapitalize="off"
        hasAutoCorrect={false}
        status={failed(errors?.email ? messages.emailInvalidError : undefined)}
        statusVariant="detached"
      />
      <TextArea
        label={messages.messageLabel}
        placeholder={messages.messagePlaceholder}
        htmlName="message"
        value={message}
        onChange={setMessage}
        size="lg"
        width="100%"
        rows={6}
        status={failed(
          errors?.message === 'min'
            ? messages.messageMinError
            : errors?.message === 'max'
              ? messages.messageMaxError
              : undefined,
        )}
        statusVariant="detached"
      />
    </FormLayout>
  );
}

/** A form is never wider than the reading column (38rem). */
const formWidth = 'calc(152 * var(--spacing-1))';

const idle: ContactState = { status: 'idle', sent: 0 };

/**
 * The contact form on its sheet of paper. The server action checks every
 * field and answers in place: an error under the field it belongs to, or
 * one line above the button saying the message went (or did not). While
 * the site can't send mail (`isOpen` false) the form says so up front and
 * its button is off.
 */
export function ContactForm({
  action,
  isOpen,
  messages,
}: {
  action: (state: ContactState, form: FormData) => Promise<ContactState>;
  isOpen: boolean;
  messages: ContactFormMessages;
}) {
  const [state, submit, isPending] = useActionState(action, idle);

  return (
    <Card variant="sheet" maxWidth={formWidth}>
      <form action={submit} noValidate>
        <VStack gap={6}>
          <VStack gap={2}>
            <Heading level={2}>{messages.title}</Heading>
            <Text color="secondary" as="p">
              {messages.description}
            </Text>
          </VStack>
          {isOpen ? null : <Banner status="warning" title={messages.alert} />}
          <Fields key={state.sent} messages={messages} errors={state.errors} />
          <VStack>
            {/* Always in the page, so a screen reader hears the answer
                arrive; empty, it takes no room. */}
            <VStack role="status">
              {state.status === 'sent' || state.status === 'failed' ? (
                <VStack paddingBlockEnd={4}>
                  {state.status === 'sent' ? (
                    <Banner status="success" title={messages.success} />
                  ) : (
                    <Banner status="error" title={messages.failure} />
                  )}
                </VStack>
              ) : null}
            </VStack>
            <HStack>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                label={messages.submitButton}
                icon={<Icon icon={PaperPlaneTiltIcon} />}
                isLoading={isPending}
                isDisabled={!isOpen}
              />
            </HStack>
          </VStack>
        </VStack>
      </form>
    </Card>
  );
}
