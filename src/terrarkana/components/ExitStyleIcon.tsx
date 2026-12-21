import React from 'react';
import { Anchor, DoorOpen, Footprints, Landmark, MoveUpRight } from 'lucide-react';
import { ExitStyle } from '../types.ts';

interface ExitStyleIconProps {
  style: ExitStyle;
  className?: string;
}

export const ExitStyleIcon: React.FC<ExitStyleIconProps> = ({ style, className = 'w-4 h-4' }) => {
  switch (style) {
    case 'path':
      return <Footprints className={className} aria-hidden="true" />;
    case 'arch':
      return <Landmark className={className} aria-hidden="true" />;
    case 'door':
      return <DoorOpen className={className} aria-hidden="true" />;
    case 'steps':
      return <MoveUpRight className={className} aria-hidden="true" />;
    case 'boat':
      return <Anchor className={className} aria-hidden="true" />;
  }
};
