import type { ReactElement } from 'react';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import ViewInArIcon from '@mui/icons-material/ViewInAr';

export interface MotionToggleProps {
  readonly depthEnabled: boolean;
  readonly onToggle: () => void;
}

/** Switches between the Z-axis journey and a flat, motion-free page. */
export default function MotionToggle({ depthEnabled, onToggle }: MotionToggleProps): ReactElement {
  return (
    <Tooltip
      title={depthEnabled ? 'Switch to flat view' : 'Switch to 3D journey'}
      placement="left"
      describeChild
    >
      <IconButton
        onClick={onToggle}
        aria-label="3D journey"
        aria-pressed={depthEnabled}
        size="small"
        sx={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          p: '0.3rem',
          '& .MuiSvgIcon-root': { fontSize: '1.25rem' },
          zIndex: 100,
          color: depthEnabled ? 'primary.main' : 'text.secondary',
          bgcolor: 'rgba(13,26,43,0.8)',
          border: '1px solid',
          borderColor: depthEnabled ? 'primary.main' : 'divider',
          backdropFilter: 'blur(8px)',
          transition: 'color 200ms, border-color 200ms',
          '&:hover': { color: 'primary.main', borderColor: 'primary.main' },
        }}
      >
        <ViewInArIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}
