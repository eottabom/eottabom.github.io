import Link from 'next/link';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Seo from '../../components/Seo';
import SidebarMultiplexAd from '../../components/SidebarMultiplexAd';
import { visualNotes } from '../../lib/visual-notes';
import { visualNotesListJsonLd } from '../../lib/visual-notes/seo';

export default function VisualNotesPage() {
    return (
        <>
            <Seo title="Visual Notes" description="기술 블로그 글의 핵심 개념을 짧은 그림 카드로 쉽게 살펴보는 Visual Notes" jsonLd={visualNotesListJsonLd(visualNotes)} />
            <div className="min-h-screen flex flex-col bg-[#f7f7f4]">
                <Header />
                <div className="w-full max-w-7xl mx-auto flex-1 flex gap-10 px-6 py-14 sm:py-20">
                <main className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-700">Eottabom&apos;s Lab</p>
                    <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-gray-900">Visual Notes</h1>
                    <p className="mt-4 max-w-2xl text-base leading-8 text-gray-600">긴 글의 핵심을 한 장씩 살펴보세요. 개념이 궁금해지면 원문에서 코드와 자세한 설명을 읽을 수 있어요.</p>
                    <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                        {visualNotes.map((note) => (
                            <Link key={note.slug} href={`/visual-notes/${note.slug}/`} className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs transition-shadow hover:shadow-lg focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-emerald-700">
                                <div className="relative aspect-4/3 overflow-hidden bg-[#e8e5d8] px-7 pt-7">
                                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">{note.category}</span>
                                    {/* 썸네일은 아래 제목을 되풀이하지 않고 표지 카드의 두 줄(heading, emphasis)을 그대로 보여 준다. */}
                                    <strong className="relative z-10 mt-4 block text-2xl font-extrabold leading-snug tracking-tight text-gray-900 break-keep">
                                        {note.frames[0].heading}<br /><span className="text-emerald-700">{note.frames[0].emphasis}</span>
                                    </strong>
                                    {note.frames[0].image && <img src={note.frames[0].image} alt="" className="absolute -bottom-10 -right-3 w-[52%]" />}
                                </div>
                                <div className="p-6">
                                    <h2 className="text-lg font-bold text-gray-900 break-keep">{note.title}</h2>
                                    <p className="mt-2 text-sm leading-6 text-gray-600 break-keep">{note.subtitle}</p>
                                    <span className="mt-5 inline-block text-sm font-semibold text-emerald-700">{note.frames.length}장으로 보기 →</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </main>
                {/* 글 상세처럼 넓은 화면(lg)에서만 오른쪽 열에 세로형 멀티플렉스 광고를 둔다. 좁은 화면에서는 칸을 만들지 않는다. */}
                <div className="hidden w-60 shrink-0 lg:block">
                    <SidebarMultiplexAd />
                </div>
                </div>
                <Footer />
            </div>
        </>
    );
}
