import { cn } from '@/lib/utils';
import type { EnumField, ProjectStatus, TaskStatus } from '@/types';

const colorMap: Record<string, string> = {
    gray:   'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700',
    blue:   'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800',
    yellow: 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-300 dark:border-yellow-800',
    green:  'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-300 dark:border-green-800',
    red:    'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/40 dark:text-red-300 dark:border-red-800',
    orange: 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-800',
};

type StatusBadgeProps = {
    status: EnumField<ProjectStatus | TaskStatus>;
    size?: 'sm' | 'md';
    className?: string;
};

export function StatusBadge({ status, size = 'md', className }: StatusBadgeProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center rounded-md border font-medium',
                size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-0.5 text-xs',
                colorMap[status.color] ?? colorMap.gray,
                className,
            )}
        >
            {status.label}
        </span>
    );
}
