'use client';

import { useState } from 'react';
import {
  BookOpenIcon,
  CameraIcon,
  GamepadIcon,
  HeadphonesIcon,
  HouseIcon,
  LaptopIcon,
  ShirtIcon,
  ShoppingBagIcon,
  SmartphoneIcon,
  TagIcon,
  WatchIcon,
} from '@/components/ui/Icons';

export const CATEGORY_ICON_OPTIONS = [
  { name: 'Smartphone', label: 'Smartphone', Icon: SmartphoneIcon },
  { name: 'Laptop', label: 'Laptop', Icon: LaptopIcon },
  { name: 'Shirt', label: 'Shirt', Icon: ShirtIcon },
  { name: 'Watch', label: 'Watch', Icon: WatchIcon },
  { name: 'Headphones', label: 'Headphones', Icon: HeadphonesIcon },
  { name: 'ShoppingBag', label: 'Shopping Bag', Icon: ShoppingBagIcon },
  { name: 'House', label: 'House', Icon: HouseIcon },
  { name: 'BookOpen', label: 'Book Open', Icon: BookOpenIcon },
  { name: 'Gamepad', label: 'Gamepad', Icon: GamepadIcon },
  { name: 'Camera', label: 'Camera', Icon: CameraIcon },
];

const CATEGORY_ICON_MAP = Object.fromEntries(
  CATEGORY_ICON_OPTIONS.map((item) => [item.name, item.Icon])
);

const SIZE_CLASSES = {
  xs: {
    box: 'h-5 w-5 rounded-[6px]',
    icon: 'h-3.5 w-3.5',
    img: 'h-5 w-5 rounded-[6px] object-cover',
  },
  sm: {
    box: 'h-9 w-9 rounded-[8px]',
    icon: 'h-4 w-4',
    img: 'h-full w-full object-cover',
  },
  md: {
    box: 'h-12 w-12 rounded-[10px]',
    icon: 'h-5 w-5',
    img: 'h-full w-full object-cover',
  },
  lg: {
    box: 'h-14 w-14 rounded-[10px]',
    icon: 'h-6 w-6',
    img: 'h-full w-full object-cover',
  },
};

export default function CategoryVisual({
  category,
  size = 'md',
  className = '',
}) {
  const [imgError, setImgError] = useState(false);
  const styles = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const imageUrl = category?.image || '';
  const iconName = category?.icon || '';
  const SelectedIcon = CATEGORY_ICON_MAP[iconName] || TagIcon;

  if (imageUrl && !imgError) {
    if (size === 'xs') {
      return (
        <img
          src={imageUrl}
          alt={category?.name || 'Category'}
          onError={() => setImgError(true)}
          className={`shrink-0 ${styles.img} ${className}`}
        />
      );
    }

    return (
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden border border-[#E5E5E5] bg-[#F7F7F7] ${styles.box} ${className}`}
      >
        <img
          src={imageUrl}
          alt={category?.name || 'Category'}
          onError={() => setImgError(true)}
          className={styles.img}
        />
      </div>
    );
  }

  if (size === 'xs') {
    return <SelectedIcon className={`shrink-0 ${styles.icon} ${className}`} />;
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-[#E5E5E5] bg-[#F7F7F7] text-[#111111] ${styles.box} ${className}`}
    >
      <SelectedIcon className={styles.icon} />
    </div>
  );
}

