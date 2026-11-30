import type { GetStaticPaths, GetStaticProps } from 'next';
import Link from 'next/link';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Seo from '../../components/Seo';
import VisualNotePlayer from '../../components/visual-notes/VisualNotePlayer';
import { CatSays } from '../../components/mascot/Eotteonyang';
import { getVisualNote, visualNotes, type VisualNote } from '../../lib/visual-notes';
import { contentFrames, frameLines, frameTitle, visualNoteJsonLd, type VisualNoteSource } from '../../lib/visual-notes/seo';
import { getPostsMetaOnly } from '../../lib/posts';

interface Props {
    note: VisualNote;
    source: VisualNoteSource | null;
}

export const getStaticPaths: GetStaticPaths = async () => ({
    paths: visualNotes.map((note) => ({ params: { slug: note.slug } })),
    fallback: false,
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
    const note = getVisualNote(String(params?.slug ?? ''));
    if (!note) {
        return { notFound: true };
    }
    // 구조화 데이터의 날짜와 키워드는 원문 글의 frontmatter 에서 가져온다.
    const post = getPostsMetaOnly().find((meta) => meta.id === note.sourceSlug);
    const source: VisualNoteSource | null = post
        ? { title: post.title, date: post.date, updated: post.updated ?? null, tags: post.tags ?? [] }
        : null;
    return { props: { note, source } };
};

// 노트 내용은 글 선택, 복사, 잘라내기, 오른쪽 클릭, 이미지 끌어가기를 막는다.
// 화면 캡처는 운영체제 기능이라 웹 페이지에서 막을 수 없다.
const blockCopy = (event: { preventDefault: () => void }): void => event.preventDefault();

export default function VisualNoteDetail({ note, source }: Props) {
    return (
        <>
            <Seo
                title={`${note.title} | Visual Notes`}
                description={note.subtitle}
                ogType="article"
                ogImage={note.frames[0]?.image}
                publishedTime={source?.date}
                modifiedTime={source?.updated ?? source?.date}
                tags={source?.tags}
                jsonLd={visualNoteJsonLd(note, source)}
            />
            <div className="min-h-screen flex flex-col bg-[#f4f2ed]">
                <Header />
                <main onCopy={blockCopy} onCut={blockCopy} onContextMenu={blockCopy} onDragStart={blockCopy} className="select-none [-webkit-touch-callout:none] w-full max-w-6xl mx-auto flex-1 px-4 py-8 sm:px-6 sm:py-14 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,34.375rem)] lg:items-center lg:gap-16">
                    <div className="max-w-lg mx-auto lg:mx-0">
                        <Link href="/visual-notes/" className="text-sm font-semibold text-emerald-800 hover:underline">← Visual Notes</Link>
                        <p className="mt-9 text-xs font-extrabold uppercase tracking-[.16em] text-emerald-700">Visual Notes / {note.category}</p>
                        <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 break-keep sm:text-5xl sm:leading-none lg:text-4xl lg:leading-10">
                            {/* 쉼표 뒤를 먼저 줄바꿈하도록 구절마다 inline-block 으로 묶는다. "Warm-up" 처럼 하이픈에서 끊기는 것도 막는다. */}
                            {note.title.split(', ').map((part, index, parts) => (
                                <span key={part} className="inline-block">{part}{index < parts.length - 1 ? ',' : ''}&nbsp;</span>
                            ))}
                        </h1>
                        <p className="mt-5 text-base leading-8 text-gray-600 break-keep">{note.subtitle}</p>
                        <CatSays className="mt-5 sm:mt-7">
                            <Link href={`/post/${note.sourceSlug}/`} className="font-semibold text-emerald-800 underline underline-offset-4">원문 읽기 ↗</Link>
                        </CatSays>
                    </div>
                    <div className="mx-auto mt-10 w-full max-w-137.5 lg:mt-0">
                        <VisualNotePlayer note={note} />
                    </div>
                </main>
                {/* 재생기는 한 번에 한 장만 그리므로, 모든 카드 내용을 글로도 둔다. 검색 엔진, AI 검색, 화면 읽기 도구가 이 텍스트를 읽는다. */}
                <section onCopy={blockCopy} onCut={blockCopy} onContextMenu={blockCopy} className="select-none w-full max-w-6xl mx-auto px-4 pb-14 sm:px-6" aria-labelledby="note-transcript-title">
                    <details className="rounded-2xl border border-gray-200 bg-white/70 px-5 py-4">
                        <summary id="note-transcript-title" className="cursor-pointer text-sm font-semibold text-emerald-800">카드 내용을 글로 보기</summary>
                        <ol className="mt-5 space-y-5 break-keep">
                            {contentFrames(note).map((frame) => (
                                <li key={frame.label}>
                                    <p className="text-xs font-bold text-emerald-700">{frame.label}</p>
                                    <h2 className="mt-1 text-base font-bold text-gray-900">{frameTitle(frame)}</h2>
                                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-6 text-gray-600">
                                        {frameLines(frame).map((line) => <li key={line}>{line}</li>)}
                                    </ul>
                                </li>
                            ))}
                        </ol>
                    </details>
                </section>
                <Footer />
            </div>
        </>
    );
}
