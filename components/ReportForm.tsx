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
import {
  Fragment,
  useActionState,
  useId,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react';

import {
  reportOptions,
  type ReportOption,
  type ReportOptionGroup,
  type ReportOptionLabels,
} from '@/lib/reportOptions';
import type { ReportErrors, ReportState } from '@/lib/reports';
import { strongMark } from '@/lib/text';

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
  /** The confirmation a report that names anyone must carry (its `**key words**` marked), and its error. */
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
export type ReportFileLimits = {
  files: number;
  fileBytes: number;
  totalBytes: number;
  fileTypes: readonly string[];
};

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

/** Copy with its `**key words**` stressed, as the pages' texts are. */
function Stressed({ text }: { text: string }) {
  return text.split(strongMark).map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} style={{ fontWeight: 'var(--font-weight-semibold)' }}>
        {part}
      </strong>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

/** What every question about one group of choices is given. */
type Choice<Value> = {
  /** The group: its options, their labels, and the name the answer travels under. */
  group: ReportOptionGroup;
  label: string;
  labels: ReportOptionLabels;
  value: Value;
  onChange: (value: Value) => void;
};

/** A question with one answer, its options side by side. Unanswered at first. */
function OneOf({ group, label, labels, value, onChange }: Choice<string>) {
  const names: Record<string, string> = labels[group];
  return (
    <RadioList
      label={label}
      htmlName={group}
      value={value}
      onChange={onChange}
      orientation="horizontal"
    >
      {reportOptions[group].map((option) => (
        <RadioListItem key={option} value={option} label={names[option]} />
      ))}
    </RadioList>
  );
}

/**
 * A question with several answers: each a slip of paper that is ticked when
 * picked. The tick box changes shape with the state, so it never rests on
 * the slip's colour alone. A slip has no form field of its own, so each
 * picked one is sent by a hidden field.
 */
function AnyOf({
  group,
  label,
  description,
  labels,
  value,
  onChange,
}: Choice<string[]> & { description: string }) {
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
              {isSelected ? <input type="hidden" name={group} value={option} /> : null}
            </SelectableCard>
          );
        })}
      </HStack>
    </VStack>
  );
}

/** A one-line text field at the form's size. */
function Line(props: ComponentProps<typeof TextInput>) {
  return <TextInput size="lg" width="100%" autoComplete="off" {...props} />;
}

/**
 * The report's fields and what the visitor has entered. Kept apart from the
 * form so a delivered report can clear them: the form gives this a new
 * `key`, and a rejected one leaves every word and picture in place.
 *
 * Every field is sent under its own name. A field that doesn't apply is not
 * in the page, so it can't be sent: the contact fields unless "leave
 * contact" is picked, the victim's name when the reporter is the victim,
 * the other person's name when the reporter doesn't know who it is. The
 * folded details stay in the page while folded, so they are sent too.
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
    files.reduce((total, { file }) => total + file.size, 0) <= limits.totalBytes &&
    files.every(
      ({ file }) => limits.fileTypes.includes(file.type) && file.size <= limits.fileBytes,
    );

  const isVictim = who === ('me' satisfies ReportOption<'who'>);
  const isUnknown = perpetrator === ('unknown' satisfies ReportOption<'perpetrator'>);
  const wantsContact = contact === 'contact';
  // The confirmation shows once the report may name someone: the reporter,
  // the victim by name or school, or whoever is doing it. The server asks
  // for it when the report does name someone (lib/reports.ts).
  const namesSomeone =
    wantsContact ||
    (!isVictim && victimName.trim() !== '') ||
    victimSchool.trim() !== '' ||
    (!isUnknown && perpetratorName.trim() !== '');

  return (
    <FormLayout>
      <AnyOf
        labels={messages.options}
        group="types"
        label={messages.typesLabel}
        description={messages.chooseAll}
        value={types}
        onChange={setTypes}
      />
      <AnyOf
        labels={messages.options}
        group="platforms"
        label={messages.platformsLabel}
        description={messages.chooseAll}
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
              labels={messages.options}
              group="who"
              label={messages.whoLabel}
              value={who}
              onChange={setWho}
            />
            {isVictim ? null : (
              <Line
                label={messages.victimNameLabel}
                placeholder={messages.victimNamePlaceholder}
                htmlName="victimName"
                value={victimName}
                onChange={setVictimName}
              />
            )}
            <Line
              label={isVictim ? messages.ownAgeLabel : messages.victimAgeLabel}
              placeholder={messages.victimAgePlaceholder}
              htmlName="victimAge"
              value={victimAge}
              onChange={setVictimAge}
              inputMode="numeric"
            />
            <Line
              label={isVictim ? messages.ownSchoolLabel : messages.victimSchoolLabel}
              placeholder={messages.victimSchoolPlaceholder}
              htmlName="victimSchool"
              value={victimSchool}
              onChange={setVictimSchool}
            />
            <OneOf
              labels={messages.options}
              group="perpetrator"
              label={messages.perpetratorLabel}
              value={perpetrator}
              onChange={setPerpetrator}
            />
            {isUnknown ? null : (
              <Line
                label={messages.perpetratorNameLabel}
                placeholder={messages.perpetratorNamePlaceholder}
                htmlName="perpetratorName"
                value={perpetratorName}
                onChange={setPerpetratorName}
              />
            )}
            <OneOf
              labels={messages.options}
              group="when"
              label={messages.whenLabel}
              value={when}
              onChange={setWhen}
            />
            <OneOf
              labels={messages.options}
              group="frequency"
              label={messages.frequencyLabel}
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
        orientation="horizontal"
      >
        <RadioListItem value="anonymous" label={messages.anonymousLabel} />
        <RadioListItem value="contact" label={messages.contactLabel} />
      </RadioList>
      {wantsContact ? (
        <>
          <Line
            label={messages.nameLabel}
            placeholder={messages.namePlaceholder}
            htmlName="name"
            value={name}
            onChange={setName}
            autoComplete="given-name"
          />
          <Line
            type="email"
            label={messages.emailLabel}
            placeholder={messages.emailPlaceholder}
            htmlName="email"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            autoCapitalize="off"
            hasAutoCorrect={false}
            status={failed(errors?.email ? messages.emailInvalidError : undefined)}
            statusVariant="detached"
          />
          <Line
            type="tel"
            label={messages.phoneLabel}
            placeholder={messages.phonePlaceholder}
            htmlName="phone"
            value={phone}
            onChange={setPhone}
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
        // A list of one: its item's label can stress the key words, which a
        // lone checkbox's plain-text label can't. The item has no form
        // field, so a ticked one is sent by a hidden field.
        <CheckboxList
          label={messages.consentLabel.replace(strongMark, '$1')}
          isLabelHidden
          status={failed(errors?.consent ? messages.consentError : undefined)}
        >
          <CheckboxListItem
            label={<Stressed text={messages.consentLabel} />}
            isChecked={consent}
            onCheck={setConsent}
            align="first-line"
          />
          {consent ? <input type="hidden" name="consent" value="on" /> : null}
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

  // What the form says back above its button. A field's own error shows at
  // the field; having said nothing has no field, so it is answered here.
  const answer =
    state.status === 'sent'
      ? ({ status: 'success', title: messages.success } as const)
      : state.status === 'failed'
        ? ({ status: 'error', title: messages.failure } as const)
        : state.errors?.report
          ? ({ status: 'error', title: messages.emptyError } as const)
          : undefined;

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
            limits={limits}
            errors={state.errors}
            files={files}
            onFiles={setFiles}
          />
          <VStack>
            {/* Always in the page, so a screen reader hears the answer
                arrive; empty, it takes no room. */}
            <VStack role="status">
              {answer ? (
                <VStack paddingBlockEnd={4}>
                  <Banner {...answer} />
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
