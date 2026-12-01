'use client';

import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Heading, Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { ArrowCounterClockwiseIcon, ArrowLeftIcon } from '@phosphor-icons/react';
import { Fragment, useEffect, useState } from 'react';

type Choice = 'a' | 'b' | 'c';

export type QuizMessages = {
  /** "Pitanje {current}/{total}" */
  questionLabel: string;
  /** "{remaining} preostalo" */
  remaining: string;
  previous: string;
  resultTitle: string;
  tryAgain: string;
  results: { good: string; average: string; bad: string };
  /** Under every result: "…posjeti ili kontaktiraj {link}!", the link leading to the report form. */
  help: string;
  helpLink: { label: string; href: string };
  questions: { question: string; options: Record<Choice, string> }[];
};

/**
 * How the answers add up, as on the old site: every question's third answer
 * is the careful one and its second the half-careful one. Six careful
 * answers is a good result; otherwise five half-careful ones is an average
 * one.
 */
function resultOf(answers: Choice[]): 'good' | 'average' | 'bad' {
  const count = (choice: Choice) => answers.filter((a) => a === choice).length;
  if (count('c') >= 6) return 'good';
  if (count('b') >= 5) return 'average';
  return 'bad';
}

const CHOICES: Choice[] = ['a', 'b', 'c'];

/** The order the answers are shown in, one per question. */
type Orders = Choice[][];

/**
 * A fixed but already mixed order, so the server and the browser's first
 * render agree and the careful answer still isn't always last.
 */
function fixedOrders(total: number): Orders {
  const patterns: Orders = [
    ['c', 'a', 'b'],
    ['b', 'c', 'a'],
    ['a', 'c', 'b'],
    ['c', 'b', 'a'],
    ['b', 'a', 'c'],
  ];
  return Array.from({ length: total }, (_, i) => patterns[i % patterns.length]);
}

/** A fresh random order for every question (Fisher–Yates). */
function randomOrders(total: number): Orders {
  return Array.from({ length: total }, () => {
    const order = [...CHOICES];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  });
}

/**
 * The safety quiz on its sheet of paper: one question at a time, each
 * answer a button that moves on to the next, a step back, and at the end
 * one of three results, where to turn if something goes wrong, and the way
 * to start again. Nothing is stored or
 * sent: the answers live only in this component.
 */
export function Quiz({ messages }: { messages: QuizMessages }) {
  const total = messages.questions.length;
  const [answers, setAnswers] = useState<Choice[]>([]);
  // The order is drawn once per attempt, so going back shows the same one.
  const [orders, setOrders] = useState<Orders>(() => fixedOrders(total));
  useEffect(() => {
    // Only in the browser, after hydration: a random order on the server
    // would not match the client's.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrders(randomOrders(total));
  }, [total]);
  const current = Math.min(answers.length, total - 1);
  const isDone = answers.length === total;
  const question = messages.questions[current];

  if (isDone) {
    return (
      <Card variant="sheet">
        <VStack gap={4} role="status">
          <Heading level={3}>{messages.resultTitle}</Heading>
          <Text type="large" as="p">
            {messages.results[resultOf(answers)]}
          </Text>
          <Text as="p">
            {messages.help.split('{link}').map((part, i) =>
              i === 0 ? (
                part
              ) : (
                <Fragment key={i}>
                  <Link href={messages.helpLink.href}>{messages.helpLink.label}</Link>
                  {part}
                </Fragment>
              ),
            )}
          </Text>
          <HStack paddingBlockStart={2}>
            <Button
              variant="primary"
              size="lg"
              label={messages.tryAgain}
              icon={<Icon icon={ArrowCounterClockwiseIcon} />}
              onClick={() => {
                setOrders(randomOrders(total));
                setAnswers([]);
              }}
            />
          </HStack>
        </VStack>
      </Card>
    );
  }

  const label = messages.questionLabel
    .replace('{current}', String(current + 1))
    .replace('{total}', String(total));

  return (
    <Card variant="sheet">
      <VStack gap={6}>
        <VStack gap={3}>
          <HStack hAlign="between" gap={4}>
            <Text type="supporting" weight="semibold">
              {label}
            </Text>
            <Text type="supporting" color="secondary">
              {messages.remaining.replace('{remaining}', String(total - current - 1))}
            </Text>
          </HStack>
          <ProgressBar label={label} isLabelHidden value={current + 1} max={total} />
        </VStack>
        <VStack gap={4}>
          {/* A new question is read out when it replaces the last one. */}
          <VStack aria-live="polite">
            <Heading level={3}>{question.question}</Heading>
          </VStack>
          <VStack gap={3}>
            {orders[current].map((choice) => (
              // A card, not a Button: an answer may run to two lines on a
              // phone, and a button's label is cut off at one.
              <ClickableCard
                key={`${current}-${choice}`}
                variant="answer"
                padding={4}
                label={question.options[choice]}
                onClick={() => setAnswers([...answers, choice])}
              >
                <Text weight="semibold">{question.options[choice]}</Text>
              </ClickableCard>
            ))}
          </VStack>
        </VStack>
        <HStack>
          <Button
            variant="ghost"
            label={messages.previous}
            icon={<Icon icon={ArrowLeftIcon} />}
            isDisabled={current === 0}
            onClick={() => setAnswers(answers.slice(0, -1))}
          />
        </HStack>
      </VStack>
    </Card>
  );
}
