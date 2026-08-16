import { ArrowDownIcon, ArrowRightIcon, ArrowUpIcon, ZapIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { EnumField, ProjectPriority, TaskPriority } from '@/types';

const iconMap: Record<string, React.ElementType> = {
    low:    ArrowDownIcon,
    medium: ArrowRightIcon,
    high:   ArrowUpIcon,
    urgent: ZapIcon,
};

const colorMap: Record<string, string> = {
    green:  'text-green-600 dark:text-green-400',
    blue:   'text-blue-600 dark:text-blue-400',
    orange: 'text-orange-500 dark:text-orange-400',
    red:    'text-red-600 dark:text-red-400',
};

type PriorityBadgeProps = {
    priority: EnumField<ProjectPriority | TaskPriority>;
    showLabel?: boolean;
    className?: string;
};

export function PriorityBadge({ priority, showLabel = true, className }: PriorityBadgeProps) {
    const Icon = iconMap[priority.value] ?? ArrowRightIcon;
    const colorClass = colorMap[priority.color] ?? 'text-muted-foreground';

    return (
        <span className={cn('inline-flex items-center gap-1 text-xs font-medium', colorClass, className)}>
            <Icon className="size-3 shrink-0" />
            {showLabel && priority.label}
        </span>
    );
}
