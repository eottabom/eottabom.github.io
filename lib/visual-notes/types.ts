export interface VisualNoteItem {
    label: string;
    title: string;
    detail?: string;
    icon?: 'database' | 'redis' | 'code' | 'external' | 'shield' | 'lock' | 'load' | 'timeout' | 'stop' | 'continue';
}

export type VisualNoteKind = 'cover' | 'list' | 'flow' | 'metrics';

export type VisualNoteTone = 'sand' | 'cream' | 'peach' | 'mint' | 'dark';

// bars 는 items 의 숫자로 그린다. 나머지 그림에는 Spring Boot Warm-up 예시 문구가 들어 있으므로 다른 주제에 그대로 쓰지 않는다.
export type VisualNoteVisual =
    | 'latency'
    | 'deferred'
    | 'classload'
    | 'routes'
    | 'once'
    | 'warmup'
    | 'gate'
    | 'http'
    | 'bars'
    | 'target'
    | 'repeat'
    | 'safety'
    | 'failure';

export interface VisualNoteFrame {
    label: string;
    heading: string;
    emphasis: string;
    ending?: string;
    lead?: string;
    items?: VisualNoteItem[];
    note?: string;
    kind: VisualNoteKind;
    tone: VisualNoteTone;
    duration: number;
    image?: string;
    visual?: VisualNoteVisual;
}

export interface VisualNote {
    slug: string;
    title: string;
    subtitle: string;
    category: string;
    sourceSlug: string;
    frames: VisualNoteFrame[];
}
