export type AgentState = 'idle' | 'working' | 'waiting_for_approval' | 'paused' | 'done' | 'error';

export interface PlanStep {
    title: string;
    description: string;
}
export type Plan = PlanStep[];

export interface ModFile {
    path: string;
    content: string; // For text files, this is the string content. For binary, it's base64.
    isBinary?: boolean;
}

export interface LogEntry {
    text?: string;
    tool?: string;
    args?: string;
    plan?: Plan;
    isError?: boolean;
    source?: 'ai' | 'user' | 'system';
}

export interface ProjectSettings {
    projectName: string;
    modDescription: string;
}
