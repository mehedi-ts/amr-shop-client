'use client';

import { useState } from 'react';
import Badge from '@/components/ui/Badge';

function getInitials(name, email) {
  const source = (name || '').trim();
  if (source) {
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }
  const emailSource = (email || '').trim();
  if (emailSource) {
    return emailSource.slice(0, 2).toUpperCase();
  }
  return 'U';
}

export default function ProfileHeader({
  name,
  email,
  image,
  badge,
  subtitle,
  action,
}) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(image && !imgError);
  const initials = getInitials(name, email);

  return (
    <section
      aria-label="Profile header"
      className="rounded-[12px] border border-[#E5E5E5] bg-white p-4 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E5E5] bg-[#111111] text-sm font-semibold tracking-wide text-white sm:h-14 sm:w-14 sm:text-base">
            {showImage ? (
              <img
                src={image}
                alt={name ? `${name} avatar` : 'Profile avatar'}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <span aria-hidden="true">{initials}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-[20px] font-semibold tracking-tight text-[#111111] sm:text-[24px]">
                {name || 'User'}
              </h1>
              {badge ? <Badge variant="dark">{badge}</Badge> : null}
            </div>
            {email ? (
              <p className="mt-0.5 truncate text-sm text-[#666666]">{email}</p>
            ) : null}
            {subtitle ? (
              <p className="mt-1 text-xs text-[#666666] sm:text-sm">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        {action ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
            {action}
          </div>
        ) : null}
      </div>
    </section>
  );
}

