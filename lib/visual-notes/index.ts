import type { VisualNote } from './types';
import { springBootWarmup } from './notes/spring-boot-warmup';

export type { VisualNote, VisualNoteFrame, VisualNoteItem, VisualNoteKind, VisualNoteTone, VisualNoteVisual } from './types';

// 새 노트는 notes/ 에 파일을 만들고 이 배열에 한 줄 추가한다. 목록에는 이 순서대로 나온다.
export const visualNotes: VisualNote[] = [
    springBootWarmup,
];

export const getVisualNote = (slug: string): VisualNote | undefined => visualNotes.find((note) => note.slug === slug);
