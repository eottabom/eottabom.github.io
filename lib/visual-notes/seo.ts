import type { VisualNote, VisualNoteFrame } from './types';

const SITE_URL = 'https://eottabom.github.io';

export interface VisualNoteSource {
    title: string;
    date: string;
    updated: string | null;
    tags: string[];
}

// 카드 한 장을 검색 엔진과 AI 가 읽을 수 있는 문장 묶음으로 만든다. 재생기는 한 번에 한 장만 그리므로 본문 텍스트는 이것으로 따로 낸다.
export const frameTitle = (frame: VisualNoteFrame): string =>
    [frame.heading, frame.emphasis, frame.ending].filter(Boolean).join(' ');

export const frameLines = (frame: VisualNoteFrame): string[] => [
    ...(frame.lead ? [frame.lead] : []),
    ...(frame.items ?? []).map((item) => {
        if (frame.kind === 'metrics') {
            return `${item.label}: ${item.title}${item.detail ?? ''}`;
        }
        // 순서 카드의 label 은 번호라서 "1단계" 로 읽히게 한다.
        const head = frame.kind === 'flow' ? `${item.label}단계: ${item.title}` : `${item.label}: ${item.title}`;
        return item.detail ? `${head}. ${item.detail.replace(/[.。]$/, '')}.` : head;
    }),
    ...(frame.note ? [frame.note] : []),
];

export const contentFrames = (note: VisualNote): VisualNoteFrame[] => note.frames.filter((frame) => frame.kind !== 'cover');

export const visualNoteUrl = (note: VisualNote): string => `${SITE_URL}/visual-notes/${note.slug}/`;

// 원문 글을 바탕으로 만든 학습 자료(LearningResource)와 경로(BreadcrumbList)를 구조화 데이터로 낸다.
export const visualNoteJsonLd = (note: VisualNote, source: VisualNoteSource | null): Record<string, unknown>[] => {
    const url = visualNoteUrl(note);
    const image = note.frames[0]?.image ? `${SITE_URL}${note.frames[0].image}` : undefined;
    const author = { '@type': 'Person', name: 'Eottabom', url: `${SITE_URL}/about/` };
    return [
        {
            '@context': 'https://schema.org',
            '@type': 'LearningResource',
            name: note.title,
            headline: note.title,
            description: note.subtitle,
            url,
            mainEntityOfPage: { '@type': 'WebPage', '@id': url },
            ...(image ? { image } : {}),
            inLanguage: 'ko',
            learningResourceType: 'Visual note',
            ...(source ? { datePublished: source.date, dateModified: source.updated ?? source.date, keywords: source.tags.join(', ') } : {}),
            about: note.category,
            author,
            publisher: { '@type': 'Person', name: 'Eottabom', url: SITE_URL },
            isBasedOn: {
                '@type': 'TechArticle',
                headline: source?.title ?? note.title,
                url: `${SITE_URL}/post/${note.sourceSlug}/`,
            },
            hasPart: contentFrames(note).map((frame, index) => ({
                '@type': 'CreativeWork',
                position: index + 1,
                name: frameTitle(frame),
                text: frameLines(frame).join(' '),
            })),
        },
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
                { '@type': 'ListItem', position: 2, name: 'Visual Notes', item: `${SITE_URL}/visual-notes/` },
                { '@type': 'ListItem', position: 3, name: note.title, item: url },
            ],
        },
    ];
};

// 목록 페이지는 노트 목록(ItemList)을 담은 CollectionPage 로 낸다.
export const visualNotesListJsonLd = (notes: VisualNote[]): Record<string, unknown>[] => [
    {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Visual Notes',
        url: `${SITE_URL}/visual-notes/`,
        inLanguage: 'ko',
        description: '기술 블로그 글의 핵심 개념을 짧은 그림 카드로 쉽게 살펴보는 Visual Notes',
        mainEntity: {
            '@type': 'ItemList',
            itemListElement: notes.map((note, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                url: visualNoteUrl(note),
                name: note.title,
            })),
        },
    },
    {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Visual Notes', item: `${SITE_URL}/visual-notes/` },
        ],
    },
];
