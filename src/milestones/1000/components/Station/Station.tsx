import type { ReactElement } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import type { SxProps, Theme } from '@mui/material/styles';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CelebrationIcon from '@mui/icons-material/Celebration';
import GitHubIcon from '@mui/icons-material/GitHub';
import KeyboardDoubleArrowDownIcon from '@mui/icons-material/KeyboardDoubleArrowDown';
import { MAGENTA } from '../../accent';
import { DISPLAY_FONT } from '../../fonts';
import type { FinaleStation, Station as StationData, StationLink } from '../../journey.data';

export interface StationProps {
  readonly station: StationData;
  /** Id for the station heading; the parent section is labelled by it. */
  readonly headingId: string;
}

const GRADIENT_TEXT = {
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
} satisfies SxProps<Theme>;

const column = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
} satisfies SxProps<Theme>;

const eyebrowSx = {
  bgcolor: 'rgba(0,212,255,0.1)',
  color: 'primary.main',
  border: '1px solid',
  borderColor: 'rgba(0,212,255,0.3)',
  fontFamily: DISPLAY_FONT,
  fontWeight: 500,
  letterSpacing: '0.08em',
  fontSize: '0.7rem',
  // Chip height is fixed in px by MUI; let it follow the fluid type.
  height: 'auto',
  py: '0.35em',
  '& .MuiChip-label': { px: '0.9em' },
} satisfies SxProps<Theme>;

const bodySx = {
  color: 'text.secondary',
  // Measure in em, so the line breaks stay the same as the type scales.
  maxWidth: '30em',
  mt: 'min(1rem, 2.5cqb)',
  fontSize: 'clamp(1rem, 2.6cqi, 1.125rem)',
  textWrap: 'pretty',
} satisfies SxProps<Theme>;

const headingFocusSx = {
  '&:focus-visible': {
    outline: '2px solid',
    outlineColor: 'primary.main',
    outlineOffset: 6,
    borderRadius: 1,
  },
} satisfies SxProps<Theme>;

function linkProps(link: StationLink): {
  href: string;
  target?: '_blank';
  rel?: string;
  'aria-label'?: string;
} {
  return link.external
    ? {
        href: link.href,
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-label': `${link.label} (opens in a new tab)`,
      }
    : { href: link.href };
}

function Finale({ station, headingId }: { station: FinaleStation; headingId: string }): ReactElement {
  return (
    <Box sx={column}>
      <Chip label={station.eyebrow} size="small" sx={{ ...eyebrowSx, color: 'warning.main', borderColor: 'rgba(255,215,0,0.35)', bgcolor: 'rgba(255,215,0,0.08)' }} />

      <Typography
        id={headingId}
        component="h2"
        tabIndex={-1}
        sx={{ ...column, ...headingFocusSx, m: 0 }}
      >
        <Box
          component="span"
          sx={{
            ...GRADIENT_TEXT,
            display: 'block',
            fontSize: 'min(clamp(4rem, 24cqi, 15rem), 26cqb)',
            fontFamily: DISPLAY_FONT,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-0.04em',
            fontVariantNumeric: 'tabular-nums',
            backgroundImage: (theme: Theme): string =>
              `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 35%, ${MAGENTA} 65%, ${theme.palette.warning.main} 100%)`,
            filter: 'drop-shadow(0 0 30px rgba(0,212,255,0.4))',
            px: 1,
          }}
        >
          {station.pr}
        </Box>{' '}
        <Box
          component="span"
          sx={{
            display: 'block',
            fontSize: 'min(clamp(1.1rem, 4.6cqi, 2.2rem), 7cqb)',
            lineHeight: 1.2,
            fontFamily: DISPLAY_FONT,
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'text.primary',
          }}
        >
          {station.title}
        </Box>
      </Typography>

      <Typography variant="body1" sx={bodySx}>
        {station.body}
      </Typography>

      {station.stats.length > 0 ? (
        <Box
          component="dl"
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            '@container (min-width: 34rem)': {
              gridTemplateColumns: `repeat(${Math.min(station.stats.length, 4)}, 1fr)`,
            },
            gap: 2,
            width: '100%',
            maxWidth: '35rem',
            mt: 3,
            mb: 0,
          }}
        >
          {station.stats.map((stat) => (
            <Box
              key={stat.label}
              sx={{
                display: 'flex',
                flexDirection: 'column-reverse',
                alignItems: 'center',
                gap: 0.5,
                p: 2,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'rgba(13,26,43,0.6)',
              }}
            >
              <Typography
                component="dt"
                variant="caption"
                sx={{ color: 'text.secondary', fontSize: '0.7rem', textTransform: 'uppercase', lineHeight: 1.2 }}
              >
                {stat.label}
              </Typography>
              <Typography
                component="dd"
                sx={{ m: 0, fontFamily: DISPLAY_FONT, fontWeight: 700, fontSize: '1.3rem', fontVariantNumeric: 'tabular-nums' }}
              >
                {stat.value}
              </Typography>
            </Box>
          ))}
        </Box>
      ) : null}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1rem', mt: 'min(2rem, 4cqb)' }}>
        <Button
          variant="contained"
          color="primary"
          size="large"
          startIcon={<GitHubIcon />}
          {...linkProps(station.primary)}
          sx={{
            px: '2em',
            py: '0.75em',
            fontSize: '0.9rem',
            color: '#050b14',
            background: (theme: Theme): string =>
              `linear-gradient(135deg, ${theme.palette.primary.main}, ${MAGENTA})`,
            boxShadow: '0 0 24px rgba(0,212,255,0.35)',
          }}
        >
          {station.primary.label}
        </Button>
        <Button
          variant="outlined"
          color="primary"
          size="large"
          startIcon={<CelebrationIcon />}
          {...linkProps(station.secondary)}
          sx={{ px: '2em', py: '0.75em', fontSize: '0.9rem', borderColor: 'rgba(0,212,255,0.4)' }}
        >
          {station.secondary.label}
        </Button>
      </Box>
    </Box>
  );
}

/** Content of one stop on the journey. Layout responds to its container. */
export default function Station({ station, headingId }: StationProps): ReactElement {
  if (station.kind === 'finale') return <Finale station={station} headingId={headingId} />;

  const isIntro = station.kind === 'intro';

  return (
    <Box sx={column}>
      <Chip label={station.eyebrow} size="small" sx={eyebrowSx} />

      {station.kind === 'milestone' ? (
        <Box
          aria-hidden="true"
          sx={{
            ...GRADIENT_TEXT,
            fontSize: 'min(clamp(3.5rem, 19cqi, 10rem), 23cqb)',
            fontFamily: DISPLAY_FONT,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.04em',
            fontVariantNumeric: 'tabular-nums',
            backgroundImage: (theme: Theme): string =>
              `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 45%, ${MAGENTA} 100%)`,
            px: 1,
          }}
        >
          {station.pr}
        </Box>
      ) : null}

      <Typography
        id={headingId}
        component={isIntro ? 'h1' : 'h2'}
        tabIndex={-1}
        sx={{
          ...headingFocusSx,
          mt: isIntro ? 'min(1.5rem, 3cqb)' : 0,
          fontSize: isIntro
            ? 'min(clamp(1.8rem, 7cqi, 3.75rem), 13cqb)'
            : 'min(clamp(1.3rem, 4.6cqi, 2.2rem), 8cqb)',
          fontFamily: DISPLAY_FONT,
          fontWeight: isIntro ? 700 : 600,
          lineHeight: 1.05,
          letterSpacing: isIntro ? '-0.03em' : '0.02em',
          // Measure in em: the headline keeps its line breaks at any screen
          // size instead of stretching to one line on wide screens.
          maxWidth: isIntro ? '11em' : '16em',
          textWrap: 'balance',
          color: 'text.primary',
        }}
      >
        {station.title}
      </Typography>

      <Typography variant="body1" sx={bodySx}>
        {station.body}
      </Typography>

      {station.kind === 'milestone' && station.link ? (
        <Link
          {...linkProps(station.link)}
          underline="always"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            mt: 'min(1.5rem, 3cqb)',
            py: 0.5,
            fontWeight: 700,
            '&:focus-visible': { outline: '2px solid', outlineOffset: 4, borderRadius: 0.5 },
          }}
        >
          {station.link.label}
          <ArrowForwardIcon fontSize="small" aria-hidden="true" />
        </Link>
      ) : null}

      {isIntro ? (
        <Typography
          variant="caption"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            mt: 'min(2.5rem, 5cqb)',
            color: 'text.secondary',
            fontSize: '0.85rem',
            letterSpacing: '0.04em',
          }}
        >
          <KeyboardDoubleArrowDownIcon fontSize="small" aria-hidden="true" />
          Scroll, swipe or press Space to travel
        </Typography>
      ) : null}
    </Box>
  );
}
