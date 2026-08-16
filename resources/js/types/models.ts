// ─── Enums (valeurs string cohérentes avec les PHP BackedEnum) ────────────────

export type ProjectStatus = 'draft' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled';
export type ProjectPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type DocumentType = 'cahier_des_charges' | 'contrat' | 'image' | 'pdf' | 'capture_ecran' | 'autre';
export type AiGenerationType =
    | 'cahier_des_charges'
    | 'fonctionnalites'
    | 'user_stories'
    | 'taches'
    | 'estimation'
    | 'resume_reunion';

// ─── Objet enum riche (retourné par les Resources Laravel) ───────────────────

export type EnumField<T extends string = string> = {
    value: T;
    label: string;
    color: string;
};

export type EnumWithIcon<T extends string = string> = {
    value: T;
    label: string;
    icon: string;
};

// ─── Pagination Laravel ───────────────────────────────────────────────────────

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
    next_page_url: string | null;
    prev_page_url: string | null;
};

// ─── User (léger, pour les relations) ────────────────────────────────────────

export type UserSummary = {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    role_on_project?: string | null;
};

// ─── Client ───────────────────────────────────────────────────────────────────

export type Client = {
    id: number;
    company_name: string;
    contact_name: string;
    email: string;
    phone: string | null;
    address: string | null;
    description: string | null;
    projects_count?: number;
    created_at: string;
    updated_at: string;
};

// ─── Project ──────────────────────────────────────────────────────────────────

export type Project = {
    id: number;
    name: string;
    description: string | null;
    status: EnumField<ProjectStatus>;
    priority: EnumField<ProjectPriority>;
    budget: string;
    start_date: string | null;
    end_date: string | null;
    progress: number;
    client?: Client;
    users?: UserSummary[];
    tasks_count?: number;
    open_tasks_count?: number;
    tasks?: Task[];
    created_at: string;
    updated_at: string;
};

// ─── Task ─────────────────────────────────────────────────────────────────────

export type Task = {
    id: number;
    project_id: number;
    title: string;
    description: string | null;
    status: EnumField<TaskStatus>;
    priority: EnumField<TaskPriority>;
    due_date: string | null;
    is_overdue: boolean;
    assignee?: UserSummary | null;
    comments_count?: number;
    comments?: Comment[];
    created_at: string;
    updated_at: string;
    can?: { update: boolean; delete: boolean };
};

// ─── Comment ──────────────────────────────────────────────────────────────────

export type Comment = {
    id: number;
    task_id: number;
    content: string;
    user?: UserSummary;
    created_at: string;
    updated_at: string;
    can?: { update: boolean; delete: boolean };
};

// ─── Document ─────────────────────────────────────────────────────────────────

export type Document = {
    id: number;
    project_id: number;
    name: string;
    type: EnumWithIcon<DocumentType>;
    file_path: string;
    url: string;
    file_size: number | null;
    formatted_size: string | null;
    uploader?: UserSummary;
    created_at: string;
    can?: { delete: boolean };
};

// ─── Meeting ──────────────────────────────────────────────────────────────────

export type Meeting = {
    id: number;
    project_id: number;
    subject: string;
    meeting_date: string;
    notes: string | null;
    decisions: string | null;
    organizer?: UserSummary;
    created_at: string;
    updated_at: string;
    can?: { update: boolean; delete: boolean };
};

// ─── AiGeneration ─────────────────────────────────────────────────────────────

export type AiGeneration = {
    id: number;
    project_id: number;
    type: EnumField<AiGenerationType>;
    input_prompt: string;
    output_content: string;
    user?: UserSummary;
    created_at: string;
    updated_at: string;
    can?: { update: boolean; delete: boolean };
};

// ─── Historique des activités ─────────────────────────────────────────────────

export type ActivityLogEntry = {
    id: number;
    event: string | null;
    description: string;
    subject_type: string | null;
    subject_id: number | null;
    subject_exists: boolean;
    properties: {
        attributes?: Record<string, unknown>;
        old?: Record<string, unknown>;
    };
    created_at: string;
    causer?: UserSummary;
};

// ─── Dashboard stats ──────────────────────────────────────────────────────────

export type DashboardStats = {
    clients_count: number;
    projects_count: number;
    active_projects_count: number;
    tasks_count: number;
    overdue_tasks_count: number;
    my_tasks_count: number;
};

export type RecentActivity = {
    type: 'client' | 'project' | 'task' | 'comment' | 'document' | 'meeting' | 'ai_generation';
    id: number;
    label: string;
    sub_label?: string;
    href: string;
    date: string;
};
