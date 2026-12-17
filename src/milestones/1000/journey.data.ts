/**
 * Content for the 1000th PR journey. Edit copy here; the components are
 * content-agnostic and render whatever stations this file exports.
 */

export interface StationLink {
  readonly href: string;
  readonly label: string;
  /** Opens in a new tab and is announced as such. */
  readonly external?: boolean;
}

export interface Stat {
  readonly label: string;
  readonly value: string;
}

interface StationBase {
  readonly id: string;
  /** Short label used by the milestone navigation. */
  readonly navLabel: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly body: string;
}

export interface IntroStation extends StationBase {
  readonly kind: 'intro';
}

export interface MilestoneStation extends StationBase {
  readonly kind: 'milestone';
  readonly pr: number;
  readonly link?: StationLink;
}

export interface FinaleStation extends StationBase {
  readonly kind: 'finale';
  readonly pr: number;
  readonly primary: StationLink;
  readonly secondary: StationLink;
  /** Headline figures. The grid is omitted while this is empty. */
  readonly stats: readonly Stat[];
}

export type Station = IntroStation | MilestoneStation | FinaleStation;

export const REPO_NAME = 'cobank-acb/shd-agrikit-ui-lib';

export const STATIONS: readonly Station[] = [
  {
    kind: 'intro',
    id: 'start',
    navLabel: 'Start',
    eyebrow: REPO_NAME,
    title: 'One thousand pull requests',
    body: 'Travel inward through the milestones that got us here. Every gate is a merge.',
  },
  {
    kind: 'milestone',
    id: 'pr-1',
    navLabel: '1',
    pr: 1,
    eyebrow: 'Pull request #1',
    title: 'Where it started',
    body: 'The first pull request opened the library to the team. Everything after it was built one review at a time.',
  },
  {
    kind: 'milestone',
    id: 'pr-100',
    navLabel: '100',
    pr: 100,
    eyebrow: 'Pull request #100',
    title: 'Finding a rhythm',
    body: 'Triple digits. Reviews became a habit and the library started to read like a shared language.',
  },
  {
    kind: 'milestone',
    id: 'pr-250',
    navLabel: '250',
    pr: 250,
    eyebrow: 'Pull request #250',
    title: 'Building momentum',
    body: 'A quarter of the way to a thousand, with more confidence behind every merge.',
  },
  {
    kind: 'milestone',
    id: 'pr-500',
    navLabel: '500',
    pr: 500,
    eyebrow: 'Pull request #500',
    title: 'Halfway there',
    body: 'We stopped to celebrate this one too. That page is still live.',
    link: { href: '/', label: 'Revisit the 500 celebration' },
  },
  {
    kind: 'milestone',
    id: 'pr-750',
    navLabel: '750',
    pr: 750,
    eyebrow: 'Pull request #750',
    title: 'The long stretch',
    body: 'Less fanfare, steady work: the fixes, docs and tests that make a library dependable.',
  },
  {
    kind: 'finale',
    id: 'pr-1000',
    navLabel: '1000',
    pr: 1000,
    eyebrow: 'Milestone reached',
    title: 'Pull Requests',
    body: 'One thousand created pull requests. Thank you to everyone who opened, reviewed and merged them.',
    // TODO(eric): add the updated repo figures, e.g. { label: 'Contributors', value: '39' }.
    stats: [],
    primary: {
      href: 'https://github.com/cobank-acb/shd-agrikit-ui-lib',
      label: 'View Repo',
      external: true,
    },
    secondary: {
      href: 'https://teams.microsoft.com/l/chat/19:0a106740780744bebdd05ab1aff16578@thread.v2/conversations?context=%7B%22contextType%22%3A%22chat%22%7D',
      label: 'Celebrate Team',
      external: true,
    },
  },
];
