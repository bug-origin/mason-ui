import { forwardRef } from 'react';
import { Button } from 'react-aria-components';
import {
  cn,
  mergeRefs,
  useCarvedPointerLight,
  useMasonMessages,
  type SlotClassNames,
} from '../core';
import { Avatar, type AvatarProps, type MasonAvatarSize } from './Avatar';
import { Popover } from './Popover';

export interface AvatarGroupMember extends Pick<AvatarProps, 'src' | 'emoji' | 'tone' | 'status'> {
  id: string;
  name: string;
}
export type AvatarGroupSlot = 'root' | 'avatar' | 'overflow' | 'list';
export interface AvatarGroupProps {
  members: readonly AvatarGroupMember[];
  label: string;
  max?: number;
  size?: MasonAvatarSize;
  overflowLabel?: (count: number) => string;
  className?: string;
  classNames?: SlotClassNames<AvatarGroupSlot>;
}

function GroupAvatarTile({
  member,
  size,
  className,
}: {
  member: AvatarGroupMember;
  size: MasonAvatarSize;
  className?: string;
}) {
  const { id: _id, name, ...avatar } = member;
  const lightRef = useCarvedPointerLight<HTMLSpanElement>({
    restEdge: 'top',
    trackFocus: false,
  });
  return (
    <Avatar
      ref={lightRef}
      {...avatar}
      name={name}
      size={size}
      role="img"
      aria-label={name}
      title={name}
      alt=""
      data-slot="avatar"
      data-mason-depth="raised"
      className={className}
    />
  );
}

const AVATAR_GROUP_SIZE_CLASS: Record<MasonAvatarSize, string> = {
  sm: 'gap-1 p-[3px] rounded-[10px]',
  md: 'gap-[5px] p-1 rounded-[13px]',
  lg: 'gap-1.5 p-1 rounded-[15px]',
};

function OverflowTrigger({
  count,
  label,
  size,
  className,
}: {
  count: number;
  label: string;
  size: MasonAvatarSize;
  className?: string;
}) {
  const lightRef = useCarvedPointerLight<HTMLButtonElement>({ restEdge: 'top' });
  return (
    <Button
      ref={lightRef}
      data-slot="overflow"
      data-mason-depth="raised"
      aria-label={label}
      className={cn(
        'mason-avatar mason-avatar-overflow relative inline-flex items-center justify-center shrink-0 w-auto cursor-pointer font-mason-mono tabular-nums font-semibold tracking-[-0.02em] leading-none select-none outline-none',
        `mason-avatar--${size}`,
        className,
      )}
    >
      +{count}
    </Button>
  );
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  {
    members = [],
    label,
    max = 4,
    size = 'md',
    overflowLabel,
    classNames,
    className,
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolveOverflowLabel = overflowLabel ?? messages.avatarOverflow;
  const dockRef = useCarvedPointerLight<HTMLDivElement>({
    restEdge: 'bottom',
    trackFocus: false,
  });
  const count = Math.max(0, Math.floor(max));
  const hidden = members.slice(count);
  return (
    <div
      ref={mergeRefs(dockRef, ref)}
      role="group"
      aria-label={label}
      data-slot="avatar-group"
      data-mason-depth="carved"
      data-size={size}
      className={cn(
        'mason-avatar-group inline-flex flex-wrap items-center mason-carved',
        AVATAR_GROUP_SIZE_CLASS[size],
        classNames?.root,
        className,
      )}
    >
      {members.slice(0, count).map((member) => (
        <GroupAvatarTile
          key={member.id}
          member={member}
          size={size}
          className={classNames?.avatar}
        />
      ))}
      {hidden.length > 0 && (
        <Popover
          title={resolveOverflowLabel(hidden.length)}
          trigger={
            <OverflowTrigger
              count={hidden.length}
              label={resolveOverflowLabel(hidden.length)}
              size={size}
              className={classNames?.overflow}
            />
          }
        >
          <ul
            data-slot="list"
            className={cn(
              'mason-member-list flex flex-col gap-[3px] min-w-[168px] max-h-[min(240px,45vh)] overflow-auto mt-1.5 mb-0 p-0 list-none',
              classNames?.list,
            )}
          >
            {hidden.map(({ id, name, ...avatar }) => (
              <li
                key={id}
                className="flex items-center gap-2.5 py-[5px] ps-1.5 pe-2 rounded-[8px] text-mason-ink text-[12.5px] font-medium [overflow-wrap:anywhere]"
              >
                <Avatar {...avatar} name={name} size="sm" aria-hidden="true" alt="" />
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </Popover>
      )}
    </div>
  );
});
