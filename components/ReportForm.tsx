'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { FileInput } from '@astryxdesign/core/FileInput';
import { FormLayout } from '@astryxdesign/core/FormLayout';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList';
import { Heading } from '@astryxdesign/core/Text';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Thumbnail } from '@astryxdesign/core/Thumbnail';
import { VStack } from '@astryxdesign/core/VStack';
import { PaperPlaneTiltIcon, XIcon } from '@phosphor-icons/react';
import { useActionState, useState } from 'react';

import type { ReportErrors, ReportState } from '@/lib/reports';

export type ReportFormMessages = {
  title: string;
  descriptionLabel: string;
  descriptionPlaceholder: string;
  descriptionRequired: string;
  descriptionTooLong: string;
  filesLabel: string;
  filesButton: string;
  /** How many pictures and how large: the hint, and the error when broken. */
  filesLimits: string;
  /** Names the button that takes a picked picture off: "Ukloni: slika.png". */
  filesRemove: string;
  contactHeader: string;
  anonymousLabel: string;
  contactLabel: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  emailInvalidError: string;
  phoneLabel: string;
  phonePlaceholder: string;
  submitButton: string;
  /** Shown while mail can't be sent at all. */
  alert: string;
  success: string;
  failure: string;
};

/** What a report's pictures may be (lib/reports.ts, passed by the page). */
export type ReportFileLimits = { files: number; fileBytes: number; fileTypes: readonly string[] };

/** A picked picture and the address of its preview in this browser. */
type Picked = { file: File; preview: string | undefined };

/** Formats a browser can't draw (iPhone photos) get no preview. */
function pick(file: File): Picked {
  const drawable = file.type.startsWith('image/') && !/hei[cf]$/.test(file.type);
  return { file, preview: drawable ? URL.createObjectURL(file) : undefined };
}

function release(picked: Picked[]) {
  for (const { preview } of picked) if (preview) URL.revokeObjectURL(preview);
}

type FieldStatus = { type: 'error'; message: string } | undefined;

const failed = (message: string | undefined): FieldStatus =>
  message ? { type: 'error', message } : undefined;

/**
 * The report's fields and what the visitor has entered. Kept apart from the
 * form so a delivered report can clear them: the form gives this a new
 * `key`, and a rejected one leaves every word and picture in place.
 *
 * The contact fields exist only while "leave contact" is picked, so an
 * anonymous report cannot carry them.
 */
function Fields({
  messages,
  limits,
  errors,
  files,
  onFiles,
}: {
  messages: ReportFormMessages;
  limits: ReportFileLimits;
  errors: ReportErrors | undefined;
  files: Picked[];
  onFiles: (files: Picked[]) => void;
}) {
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('anonymous');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const filesFit =
    files.length <= limits.files &&
    files.every(
      ({ file }) => limits.fileTypes.includes(file.type) && file.size <= limits.fileBytes,
    );

  return (
    <FormLayout>
      <TextArea
        label={messages.descriptionLabel}
        placeholder={messages.descriptionPlaceholder}
        htmlName="description"
        value={description}
        onChange={setDescription}
        size="lg"
        width="100%"
        rows={6}
        status={failed(
          errors?.description === 'required'
            ? messages.descriptionRequired
            : errors?.description === 'max'
              ? messages.descriptionTooLong
              : undefined,
        )}
        statusVariant="detached"
      />
      {/* The drop zone only ever adds: it stays empty, and what was picked
          shows under it as pictures, each with its own remove button. */}
      <VStack gap={3}>
        <FileInput
          label={messages.filesLabel}
          description={messages.filesLimits}
          placeholder={messages.filesButton}
          value={[]}
          onChange={(added) => {
            const list = Array.isArray(added) ? added : added ? [added] : [];
            onFiles([...files, ...list.map(pick)]);
          }}
          // No `accept`, `maxSize` or `maxFiles` here: FileInput would reject
          // with its own English sentences. The check above answers in the
          // page's language instead.
          isMultiple
          mode="dropzone"
          width="100%"
          status={failed(!filesFit || errors?.files ? messages.filesLimits : undefined)}
          statusVariant="detached"
        />
        {files.length > 0 ? (
          <HStack
            as="ul"
            gap={4}
            wrap="wrap"
            paddingBlockStart={2}
            style={{ listStyle: 'none', margin: 0, paddingInlineStart: 0 }}
          >
            {files.map((picked, index) => (
              <VStack
                as="li"
                key={picked.preview ?? `${picked.file.name}-${index}`}
                style={{ position: 'relative' }}
              >
                <Thumbnail src={picked.preview} alt={picked.file.name} label={picked.file.name} />
                <Button
                  variant="remove"
                  size="sm"
                  isIconOnly
                  label={`${messages.filesRemove}: ${picked.file.name}`}
                  icon={<Icon icon={XIcon} size="sm" />}
                  onClick={() => {
                    release([picked]);
                    onFiles(files.filter((other) => other !== picked));
                  }}
                />
              </VStack>
            ))}
          </HStack>
        ) : null}
      </VStack>
      <RadioList
        label={messages.contactHeader}
        htmlName="contact"
        value={contact}
        onChange={setContact}
        // Side by side where there is room; the theme lets an option that
        // doesn't fit drop under the others rather than break its label.
        orientation="horizontal"
      >
        <RadioListItem value="anonymous" label={messages.anonymousLabel} />
        <RadioListItem value="contact" label={messages.contactLabel} />
      </RadioList>
      {contact === 'contact' ? (
        <>
          <TextInput
            label={messages.nameLabel}
            placeholder={messages.namePlaceholder}
            htmlName="name"
            value={name}
            onChange={setName}
            size="lg"
            width="100%"
            autoComplete="given-name"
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
          <TextInput
            type="tel"
            label={messages.phoneLabel}
            placeholder={messages.phonePlaceholder}
            htmlName="phone"
            value={phone}
            onChange={setPhone}
            size="lg"
            width="100%"
            autoComplete="tel"
          />
        </>
      ) : null}
    </FormLayout>
  );
}

/** A form is never wider than the reading column (38rem). */
const formWidth = 'calc(152 * var(--spacing-1))';

const idle: ReportState = { status: 'idle', sent: 0 };

/**
 * The SOS report form on its sheet of paper. One thing is required: what
 * happened. Pictures and contact details are optional, and a report is
 * anonymous unless the visitor chooses otherwise. The server action checks
 * everything again and answers in place, as on the contact form. While the
 * site can't send mail (`isOpen` false) the form says so up front and its
 * button is off.
 */
export function ReportForm({
  action,
  isOpen,
  limits,
  messages,
}: {
  action: (state: ReportState, form: FormData) => Promise<ReportState>;
  isOpen: boolean;
  limits: ReportFileLimits;
  messages: ReportFormMessages;
}) {
  // The pictures live here, not in the fields: FileInput keeps them in
  // state rather than in the form, so the submit adds them to what is sent.
  const [files, setFiles] = useState<Picked[]>([]);
  const [state, submit, isPending] = useActionState(
    async (previous: ReportState, form: FormData) => {
      for (const { file } of files) form.append('files', file);
      const next = await action(previous, form);
      if (next.status === 'sent') {
        release(files);
        setFiles([]);
      }
      return next;
    },
    idle,
  );

  return (
    <Card variant="sheet" maxWidth={formWidth}>
      <form action={submit} noValidate>
        <VStack gap={6}>
          <Heading level={2}>{messages.title}</Heading>
          {isOpen ? null : <Banner status="warning" title={messages.alert} />}
          <Fields
            key={state.sent}
            messages={messages}
            limits={limits}
            errors={state.errors}
            files={files}
            onFiles={setFiles}
          />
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
                variant="sos"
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
