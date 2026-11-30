/**
 * A piece of a long text (an activity, a guide): a paragraph, a subheading
 * or a list. `components/ArticleBody.tsx` renders them in order.
 */
export type Block =
  | {type: 'p'; text: string}
  | {type: 'h2'; text: string}
  | {type: 'ul'; items: string[]};
