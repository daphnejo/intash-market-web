import {
  Cpu,
  Dumbbell,
  Footprints,
  Home,
  LampDesk,
  Laptop,
  Shirt,
  Smartphone,
  Sparkles,
  Watch,
} from 'lucide-react';
import React from 'react';
import {CategoryIconKey} from '../../types';

interface CategoryIconProps {
  iconKey: CategoryIconKey;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({iconKey, className = 'w-5 h-5'}) => {
  switch (iconKey) {
    case 'cpu':
      return <Cpu className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'home-appliance':
      return <Home className={className} />;
    case 'shirt':
      return <Shirt className={className} />;
    case 'footprints':
      return <Footprints className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'lamp':
      return <LampDesk className={className} />;
    case 'dumbbell':
      return <Dumbbell className={className} />;
    case 'watch':
    default:
      return <Watch className={className} />;
  }
};
