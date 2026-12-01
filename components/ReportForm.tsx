'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { CheckboxList, CheckboxListItem } from '@astryxdesign/core/CheckboxList';
import { Collapsible } from '@astryxdesign/core/Collapsible';
import { FileInput } from '@astryxdesign/core/FileInput';
import { FormLayout } from '@astryxdesign/core/FormLayout';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList';
import { SelectableCard } from '@astryxdesign/core/SelectableCard';
import { Heading, Text } from '@astryxdesign/core/Text';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Thumbnail } from '@astryxdesign/core/Thumbnail';
import { VStack } from '@astryxdesign/core/VStack';
import {
  CheckSquareIcon,
  PaperPlaneTiltIcon,
  ShieldCheckIcon,
  SquareIcon,
  WarningCircleIcon,
  XIcon,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import { useActionState, useId, useState, type ReactNode } from 'react';

import {
  reportOptions,
  type ReportOption,
  type ReportOptionGroup,
  type ReportOptionLabels,
} from '@/lib/reportOptions';
import type { ReportErrors, ReportState } from '@/lib/reports';

export type ReportFormMessages = {
  title: string;
  /** Under the title: how little is enough to send. */
  intro: string;
  /** Shown when nothing was picked and nothing was written. */
  emptyError: string;
  /** Under each question that takes several answers. */
  chooseAll: string;
  typesLabel: string;
  platformsLabel: string;
  descriptionLabel: string;
  descriptionPlaceholder: string;
  descriptionTooLong: string;
  filesLabel: string;
  filesButton: string;
  /** How many pictures and how large: the hint, and the error when broken. */
  filesLimits: string;
  /** Names the button that takes a picked picture off: "Ukloni: slika.png". */
  filesRemove: string;
  /** Opens the optional questions. */
  detailsLabel: string;
  whoLabel: string;
  victimNameLabel: string;
  victimNamePlaceholder: string;
  victimAgeLabel: string;
  victimAgePlaceholder: string;
  victimSchoolLabel: string;
  victimSchoolPlaceholder: string;
  /** The age and school questions when the reporter is the victim. */
  ownAgeLabel: string;
  ownSchoolLabel: string;
  perpetratorLabel: string;
  perpetratorNameLabel: string;
  perpetratorNamePlaceholder: string;
  whenLabel: string;
  frequencyLabel: string;
  /** The label of every choice, by group and name. */
  options: ReportOptionLabels;
  contactHeader: string;
  /** Under "send anonymously": we can't write back. */
  anonymousNotice: string;
  /** Under the contact fields: what we do with them. */
  contactNotice: string;
  /** The confirmation a report that names anyone must carry (as plain text), and its error. */
  consentLabel: string;
  consentError: string;
  /** Above the button: a report is not an emergency call. */
  emergencyNotice: string;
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

/** A short notice on the sheet: an icon and one or two sentences. */
function Notice({ icon, children }: { icon: PhosphorIcon; children: ReactNode }) {
  return (
    <Card variant="muted" padding={4}>
      <HStack gap={3} vAlign="start">
        <Icon icon={icon} color="accent" />
        <Text as="p">{children}</Text>
      </HStack>
    </Card>
  );
}

/** A question with one answer, its options side by side. Unanswered at first. */
function OneOf<G extends ReportOptionGroup>({
  group,
  label,
  labels,
  value,
  onChange,
}: {
  group: G;
  label: string;
  labels: ReportOptionLabels;
  value: string;
  onChange: (value: string) => void;
}) {
  const names: Record<string, string> = labels[group];
  return (
    <RadioList label={label} value={value} onChange={onChange} orientation="horizontal">
      {reportOptions[group].map((option) => (
        <RadioListItem key={option} value={option} label={names[option]} />
      ))}
    </RadioList>
  );
}

/**
 * A question with several answers: each a slip of paper that is ticked when
 * picked. The tick box changes shape with the state, so it never rests on
 * the slip's colour alone.
 */
function AnyOf<G extends ReportOptionGroup>({
  group,
  label,
  description,
  labels,
  value,
  onChange,
}: {
  group: G;
  label: string;
  description: string;
  labels: ReportOptionLabels;
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const id = useId();
  const names: Record<string, string> = labels[group];
  return (
    <VStack gap={2} role="group" aria-labelledby={id}>
      <VStack>
        <Text id={id} weight="medium" color="secondary">
          {label}
        </Text>
        <Text type="supporting">{description}</Text>
      </VStack>
      <HStack gap={2} wrap="wrap">
        {reportOptions[group].map((option) => {
          const isSelected = value.includes(option);
          return (
            <SelectableCard
              key={option}
              label={names[option]}
              isSelected={isSelected}
              onChange={(on) =>
                onChange(on ? [...value, option] : value.filter((other) => other !== option))
              }
              padding={3}
            >
              <HStack gap={2} vAlign="center">
                <Icon icon={isSelected ? CheckSquareIcon : SquareIcon} />
                <Text>{names[option]}</Text>
              </HStack>
            </SelectableCard>
          );
        })}
      </HStack>
    </VStack>
  );
}

/**
 * The report's fields and what the visitor has entered. Kept apart from the
 * form so a delivered report can clear them: the form gives this a new
 * `key`, and a rejected one leaves every word and picture in place.
 *
 * The contact fields exist only while "leave contact" is picked, so an
 * anonymous report cannot carry them, and the confirmation only while the
 * report may name someone. The choices and the optional details
 * travel as hidden fields written from state, so folding the details away
 * keeps what was entered there; the victim's name is left out when the
 * reporter is the victim.
 */
function Fields({
  messages,
  consentLabel,
  limits,
  errors,
  files,
  onFiles,
}: {
  messages: ReportFormMessages;
  consentLabel: ReactNode;
  limits: ReportFileLimits;
  errors: ReportErrors | undefined;
  files: Picked[];
  onFiles: (files: Picked[]) => void;
}) {
  const [types, setTypes] = useState<string[]>([]);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [who, setWho] = useState('');
  const [victimName, setVictimName] = useState('');
  const [victimAge, setVictimAge] = useState('');
  const [victimSchool, setVictimSchool] = useState('');
  const [perpetrator, setPerpetrator] = useState('');
  const [perpetratorName, setPerpetratorName] = useState('');
  const [when, setWhen] = useState('');
  const [frequency, setFrequency] = useState('');
  const [contact, setContact] = useState('anonymous');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);

  const filesFit =
    files.length <= limits.files &&
    files.every(
      ({ file }) => limits.fileTypes.includes(file.type) && file.size <= limits.fileBytes,
    );

  const isVictim = who === ('me' satisfies ReportOption<'who'>);
  const isUnknown = perpetrator === ('unknown' satisfies ReportOption<'perpetrator'>);
  // The confirmation shows once the report may name someone: the reporter
  // ("leave contact"), the victim by name or school, or whoever is doing it. The server asks for
  // it by the same rule (lib/reports.ts).
  const namesSomeone =
    contact === 'contact' ||
    (!isVictim && victimName.trim() !== '') ||
    victimSchool.trim() !== '' ||
    (!isUnknown && perpetratorName.trim() !== '');
  const hidden: [name: string, value: string][] = [
    ...types.map((type): [string, string] => ['types', type]),
    ...platforms.map((platform): [string, string] => ['platforms', platform]),
    ['who', who],
    ['victimName', isVictim ? '' : victimName],
    ['victimAge', victimAge],
    ['victimSchool', victimSchool],
    ['perpetrator', perpetrator],
    ['perpetratorName', isUnknown ? '' : perpetratorName],
    ['consent', namesSomeone && consent ? 'on' : ''],
    ['when', when],
    ['frequency', frequency],
  ];

  return (
    <FormLayout>
      {hidden.map(([name, value], index) =>
        value ? <input key={`${name}-${index}`} type="hidden" name={name} value={value} /> : null,
      )}
      <AnyOf
        group="types"
        label={messages.typesLabel}
        description={messages.chooseAll}
        labels={messages.options}
        value={types}
        onChange={setTypes}
      />
      <AnyOf
        group="platforms"
        label={messages.platformsLabel}
        description={messages.chooseAll}
        labels={messages.options}
        value={platforms}
        onChange={setPlatforms}
      />
      <TextArea
        label={messages.descriptionLabel}
        placeholder={messages.descriptionPlaceholder}
        htmlName="description"
        value={description}
        onChange={setDescription}
        size="lg"
        width="100%"
        rows={4}
        status={failed(errors?.description ? messages.descriptionTooLong : undefined)}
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
      <Card variant="muted" padding={0}>
        <Collapsible
          defaultIsOpen={false}
          trigger={<Text weight="semibold">{messages.detailsLabel}</Text>}
        >
          <FormLayout>
            <OneOf
              group="who"
              label={messages.whoLabel}
              labels={messages.options}
              value={who}
              onChange={setWho}
            />
            {isVictim ? null : (
              <TextInput
                label={messages.victimNameLabel}
                placeholder={messages.victimNamePlaceholder}
                value={victimName}
                onChange={setVictimName}
                size="lg"
                width="100%"
                autoComplete="off"
              />
            )}
            <TextInput
              label={isVictim ? messages.ownAgeLabel : messages.victimAgeLabel}
              placeholder={messages.victimAgePlaceholder}
              value={victimAge}
              onChange={setVictimAge}
              size="lg"
              width="100%"
              inputMode="numeric"
              autoComplete="off"
            />
            <TextInput
              label={isVictim ? messages.ownSchoolLabel : messages.victimSchoolLabel}
              placeholder={messages.victimSchoolPlaceholder}
              value={victimSchool}
              onChange={setVictimSchool}
              size="lg"
              width="100%"
              autoComplete="off"
            />
            <OneOf
              group="perpetrator"
              label={messages.perpetratorLabel}
              labels={messages.options}
              value={perpetrator}
              onChange={setPerpetrator}
            />
            {isUnknown ? null : (
              <TextInput
                label={messages.perpetratorNameLabel}
                placeholder={messages.perpetratorNamePlaceholder}
                value={perpetratorName}
                onChange={setPerpetratorName}
                size="lg"
                width="100%"
                autoComplete="off"
              />
            )}
            <OneOf
              group="when"
              label={messages.whenLabel}
              labels={messages.options}
              value={when}
              onChange={setWhen}
            />
            <OneOf
              group="frequency"
              label={messages.frequencyLabel}
              labels={messages.options}
              value={frequency}
              onChange={setFrequency}
            />
          </FormLayout>
        </Collapsible>
      </Card>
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
          <Text as="p" color="secondary">
            {messages.contactNotice}
          </Text>
        </>
      ) : (
        <Notice icon={ShieldCheckIcon}>{messages.anonymousNotice}</Notice>
      )}
      {namesSomeone ? (
        // A list of one: its item takes a label with the key words stressed,
        // which a lone checkbox's plain-text label can't.
        <CheckboxList
          label={messages.consentLabel}
          isLabelHidden
          status={failed(errors?.consent ? messages.consentError : undefined)}
        >
          <CheckboxListItem
            label={consentLabel}
            aria-label={messages.consentLabel}
            isChecked={consent}
            onCheck={setConsent}
            align="first-line"
          />
        </CheckboxList>
      ) : null}
      <Notice icon={WarningCircleIcon}>{messages.emergencyNotice}</Notice>
    </FormLayout>
  );
}

/** A form is never wider than the reading column (38rem). */
const formWidth = 'calc(152 * var(--spacing-1))';

const idle: ReportState = { status: 'idle', sent: 0 };

/**
 * The SOS report form on its sheet of paper. One thing is required: to say
 * what is happening, by picking it or by writing it. The other questions,
 * the pictures and the contact details are optional, and a report is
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
  consentLabel,
}: {
  action: (state: ReportState, form: FormData) => Promise<ReportState>;
  isOpen: boolean;
  limits: ReportFileLimits;
  messages: ReportFormMessages;
  /** The confirmation's text as shown, its key words stressed by the page. */
  consentLabel: ReactNode;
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
          <VStack gap={2}>
            <Heading level={2}>{messages.title}</Heading>
            <Text as="p" color="secondary">
              {messages.intro}
            </Text>
          </VStack>
          {isOpen ? null : <Banner status="warning" title={messages.alert} />}
          <Fields
            key={state.sent}
            messages={messages}
            consentLabel={consentLabel}
            limits={limits}
            errors={state.errors}
            files={files}
            onFiles={setFiles}
          />
          <VStack>
            {/* Always in the page, so a screen reader hears the answer
                arrive; empty, it takes no room. */}
            <VStack role="status">
              {state.status === 'sent' || state.status === 'failed' || state.errors?.report ? (
                <VStack paddingBlockEnd={4}>
                  {state.status === 'sent' ? (
                    <Banner status="success" title={messages.success} />
                  ) : state.status === 'invalid' ? (
                    <Banner status="error" title={messages.emptyError} />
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
