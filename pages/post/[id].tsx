import {
  GetStaticPaths,
  InferGetStaticPropsType
} from 'next';
import { MDXRemote, MDXRemoteSerializeResult } from 'next-mdx-remote';
import {getAllPostIds, getPostData, getPostsMetaOnly, PostMeta} from '../../lib/posts';
import Header from '../../components/Header';
import Seo from '../../components/Seo';
import Panel from '../../components/Panel';
import { BlueText, RedText, GreenText, StepNumber } from '../../components/Highlight';
import Cite from '../../components/Cite';
import { useTocObserver } from '../../lib/useTocObserver';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Calendar, ChevronRight, Clock, Home, List, ListTree, RefreshCw } from 'lucide-react';
import CatNav from '../../components/CatNav';
import { Tabs, Tab } from "../../components/Tabs";
import { Kbd, KeyCombo, TopShortcut } from "../../components/Keyboard";
import KeyboardVisual from "../../components/KeyboardVisual";
import dynamic from 'next/dynamic';
import G1GCSimulator from '../../components/G1GCSimulator';
import CodeBlock from '../../components/CodeBlock';
import Mermaid from '../../components/Mermaid';
import PoolLifecycleDiagram from '../../components/PoolLifecycleDiagram';
import ConnectReadTimeoutSimulator from '../../components/ConnectReadTimeoutSimulator';
import KeepAliveAlignmentSimulator from '../../components/KeepAliveAlignmentSimulator';
import JvmErgonomicsSimulator from '../../components/JvmErgonomicsSimulator';
import { headingComponents } from '../../components/HeadingAnchor';
import { MdxTable } from '../../components/MdxTable';
import { desktopOnly } from '../../components/DesktopOnly';
import { loadKnowledge } from '../../lib/knowledge/load';
import { categoryColor } from '../../lib/knowledge/colors';
import SidebarMultiplexAd from '../../components/SidebarMultiplexAd';

// 모바일에서는 안내 카드로 대신 보여줄 시뮬레이터들. 렌더링마다 새 컴포넌트가 만들어지지 않도록 모듈에서 한 번만 감싼다.
const desktopOnlyComponents = {
  KeyboardVisual: desktopOnly(KeyboardVisual),
  G1GCSimulator: desktopOnly(G1GCSimulator),
  PoolLifecycleDiagram: desktopOnly(PoolLifecycleDiagram),
  ConnectReadTimeoutSimulator: desktopOnly(ConnectReadTimeoutSimulator),
  KeepAliveAlignmentSimulator: desktopOnly(KeepAliveAlignmentSimulator),
  JvmErgonomicsSimulator: desktopOnly(JvmErgonomicsSimulator),
};

const Giscus = dynamic(() => import('../../components/Giscus'), {
  ssr: false,
});

// 개발 서버에서만 글 화면 편집기를 불러온다. 배포 빌드에는 포함되지 않는다.
const isDev = process.env.NODE_ENV === 'development';
const DevEditor =
  isDev
    ? dynamic(() => import('../../components/DevEditor'), { ssr: false })
    : () => null;
import {serialize} from "next-mdx-remote/serialize";

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

type PostData = {
  id: string;
  title: string;
  date: string;
  updated?: string;
  tags?: string[];
  summary?: string;
  description?: string;
  readingMinutes?: number;
  mdxSource: MDXRemoteSerializeResult;
};

export const getStaticPaths: GetStaticPaths = async () => {
  const paths = getAllPostIds();
  return { paths, fallback: false };
};

export const getStaticProps = async ({ params }: { params: any }) => {
  const postData = await getPostData(params?.id as string);
  const allPosts = getPostsMetaOnly();

  const relatedPosts = allPosts
      .filter(
          (post) =>
              post.id !== postData.id &&
              post.tags?.some((tag) => postData.tags?.includes(tag))
      );

  // knowledge/articles.json 에 이 글이 있을 때만 개념을 넘긴다. 없으면 빈 배열이라 영역을 그리지 않는다.
  const knowledge = loadKnowledge();
  const conceptIds = knowledge.articles.find((article) => article.id === postData.id)?.concepts ?? [];
  const postConcepts = conceptIds.flatMap((conceptId) => {
    const concept = knowledge.concepts.find((item) => item.id === conceptId);
    return concept ? [{ id: concept.id, name: concept.name, category: concept.category }] : [];
  });

  return {
    props: {
      postData,
      relatedPosts,
      postConcepts,
    },
  };
};

export default function Post({ postData, relatedPosts, postConcepts }: InferGetStaticPropsType<typeof getStaticProps>) {
  const [toc, activeId] = useTocObserver();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollHint, setShowScrollHint] = useState(false);

  const [visibleRelatedCount, setVisibleRelatedCount] = useState(3);
  const visibleRelatedPosts = relatedPosts.slice(0, visibleRelatedCount);
  const hasMoreRelated = visibleRelatedCount < relatedPosts.length;

  useEffect(() => {
    setTimeout(() => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.error("Adsbygoogle push error:", e);
      }
    }, 500);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && el.scrollHeight > el.clientHeight) {
      setShowScrollHint(true);
    }
  }, [toc]);

  // 현재 위치가 바뀌면 목차 안에서도 해당 항목이 보이도록 목차 영역만 스크롤한다.
  useEffect(() => {
    const el = scrollRef.current;
    const item = el?.querySelector<HTMLElement>(`[data-toc-id="${CSS.escape(activeId)}"]`);
    if (!el || !item) return;
    const top = item.offsetTop - el.offsetTop;
    if (top < el.scrollTop || top + item.offsetHeight > el.scrollTop + el.clientHeight - 64) {
      el.scrollTo({ top: Math.max(0, top - el.clientHeight / 3), behavior: 'smooth' });
    }
  }, [activeId]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;

    const isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 10;
    setShowScrollHint(!isAtBottom);
  };

  const components = {
    info: (props: any) => <Panel type="info" {...props} />,
    warning: (props: any) => <Panel type="warning" {...props} />,
    danger: (props: any) => <Panel type="danger" {...props} />,
    success: (props: any) => <Panel type="success" {...props} />,
    note: (props: any) => <Panel type="note" {...props} />,
    tip: (props: any) => <Panel type="tip" {...props} />,
    neutral: (props: any) => <Panel type="neutral" {...props} />,
    quote: (props: any) => <Panel type="quote" {...props} />,
    cite: Cite,
    BlueText,
    RedText,
    GreenText,
    StepNumber,
    Tabs,
    Tab,
    Kbd,
    KeyCombo,
    TopShortcut,
    KeyboardVisual: desktopOnlyComponents.KeyboardVisual,
    G1GCSimulator: desktopOnlyComponents.G1GCSimulator,
    pre: CodeBlock,
    Mermaid,
    PoolLifecycleDiagram: desktopOnlyComponents.PoolLifecycleDiagram,
    ConnectReadTimeoutSimulator: desktopOnlyComponents.ConnectReadTimeoutSimulator,
    KeepAliveAlignmentSimulator: desktopOnlyComponents.KeepAliveAlignmentSimulator,
    JvmErgonomicsSimulator: desktopOnlyComponents.JvmErgonomicsSimulator,
    ...headingComponents,
    table: MdxTable,
    a: (props: any) => <a {...props} target="_blank" rel="noopener noreferrer" />
  };

  const seoDescription = postData.description || postData.summary || postData.title;

  const blogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: postData.title,
    description: seoDescription,
    datePublished: postData.date,
    dateModified: postData.updated || postData.date,
    author: {
      '@type': 'Person',
      name: 'Eottabom',
      url: 'https://eottabom.github.io/about/',
    },
    publisher: {
      '@type': 'Person',
      name: 'Eottabom',
      url: 'https://eottabom.github.io',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://eottabom.github.io/post/${postData.id}/`,
    },
    inLanguage: 'ko',
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['article h1', 'article h2', 'article p'],
    },
    ...(postData.tags && { keywords: postData.tags.join(', ') }),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://eottabom.github.io/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Posts',
        item: 'https://eottabom.github.io/post/',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: postData.title,
        item: `https://eottabom.github.io/post/${postData.id}/`,
      },
    ],
  };

  return (
      <>
        <Seo
          title={postData.title}
          description={seoDescription}
          ogType="article"
          publishedTime={postData.date}
          modifiedTime={postData.updated}
          tags={postData.tags}
          jsonLd={[blogPostingJsonLd, breadcrumbJsonLd]}
        />
        <Header />
        <div className="max-w-360 mx-auto px-6 py-20 flex gap-16">
          {/* Main content */}
          <main className="flex-1 prose prose-xl max-w-none break-keep text-pretty">
            <nav aria-label="breadcrumb" className="not-prose mb-4 flex items-center gap-1.5 text-sm text-gray-500">
              <Link href="/" className="-my-2 py-2 hover:text-blue-600">Home</Link>
              <ChevronRight className="h-3.5 w-3.5 text-gray-400" aria-hidden />
              <Link href="/post" className="-my-2 py-2 hover:text-blue-600">Posts</Link>
            </nav>
            <h1 className="text-4xl font-bold mb-4" data-dev-meta={isDev || undefined}>{postData.title}</h1>
            <div className="not-prose mb-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4" aria-hidden />
                <time dateTime={postData.date}>{postData.date}</time>
              </span>
              {postData.updated && postData.updated !== postData.date && (
                  <span className="inline-flex items-center gap-1.5">
                    <RefreshCw className="h-4 w-4" aria-hidden />
                    <span>수정 <time dateTime={postData.updated}>{postData.updated}</time></span>
                  </span>
              )}
              {postData.readingMinutes && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4" aria-hidden />
                    <span>약 {postData.readingMinutes}분</span>
                  </span>
              )}
            </div>
            {postData.tags && (
                <div className="flex flex-wrap gap-2 mb-8" data-dev-meta={isDev || undefined}>
                  {postData.tags.map((tag) => (
                      <span
                          key={tag}
                          className="px-2 py-1 text-sm font-medium bg-blue-50 text-blue-700 rounded-md"
                      >
                      #{tag}
                      </span>
                  ))}
                </div>
            )}
            <article className="overflow-x-auto">
              <MDXRemote {...postData.mdxSource} components={components}/>
            </article>
            <DevEditor postId={postData.id} />
            <Giscus />
            {postConcepts.length > 0 && (
                <div className="mt-20 p-6 border rounded-2xl bg-gray-50 shadow-xs">
                  <h2 className="text-xl font-bold flex items-center gap-2 mb-2">
                    🧩 <span>이 글의 개념</span>
                  </h2>
                  <p className="text-sm text-gray-500 mb-5">개념을 누르면 지식 그래프에서 그 개념과 이어진 개념, 글을 볼 수 있어요.</p>
                  <ul className="not-prose m-0 flex list-none flex-wrap gap-2 p-0">
                    {postConcepts.map((concept) => (
                        <li key={concept.id} className="m-0 p-0 before:hidden">
                          <Link
                              href={`/knowledge/?concept=${concept.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-full no-underline transition hover:border-gray-400 hover:text-gray-900"
                          >
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: categoryColor(concept.category) }} aria-hidden />
                            {concept.name}
                          </Link>
                        </li>
                    ))}
                  </ul>
                </div>
            )}
            {relatedPosts.length > 0 && (
                <div className={`${postConcepts.length > 0 ? 'mt-6' : 'mt-20'} p-6 border rounded-2xl bg-gray-50 shadow-xs`}>
                  <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
                    🏷️ <span>같은 태그의 글 보기</span>
                  </h2>

                  {/* 글 본문(prose)의 li 위아래 여백 대신 gap 으로 16px 간격만 둔다. v4 의 space-y 는 prose 여백을 이기지 못한다. */}
                  <ul className="flex flex-col gap-4 [&>li]:my-0">
                    {visibleRelatedPosts.map((post) => (
                        <li key={post.id} className="flex flex-col">
                          <Link
                              href={`/post/${post.id}`}
                              className="text-base font-medium text-gray-800 hover:text-blue-600 no-underline transition"
                          >
                            {post.title}
                          </Link>
                          <span className="text-sm text-gray-500">
                            {post.tags?.map((tag) => `#${tag}`).join(' ')}
                          </span>
                        </li>
                    ))}
                  </ul>
                  {/* 더 보기 버튼 */}
                  {hasMoreRelated && (
                      <div className="mt-6 text-center">
                        <button
                            onClick={() => setVisibleRelatedCount((prev) => prev + 3)}
                            className="px-5 py-2 text-sm font-medium rounded-md bg-gray-200 hover:bg-gray-300 text-gray-800 transition"
                        >
                          더 보기
                        </button>
                      </div>
                  )}
                </div>
            )}
            {/* ads */}
            <div className="mt-10 flex justify-center min-h-[100px]">
              <div style={{width: "100%", maxWidth: "728px", minHeight: "100px"}}>
                <ins
                    className="adsbygoogle"
                    style={{display: "block", width: "100%", minHeight: "100px"}}
                    data-ad-client="ca-pub-5103032140213770"
                    data-ad-slot="3384415421"
                    data-ad-format="autorelaxed"
                ></ins>
              </div>
            </div>
          </main>

          {/* Table of contents */}
          {/* 오른쪽 열은 본문 높이만큼 늘어난다. 목차는 그 안에서 화면에 붙어 따라오고,
              세로형 멀티플렉스 광고(화면보다 길다)는 열 맨 아래에 둬서 글 끝 무렵 목차를 밀어 올리며 나타나게 한다. */}
          <div className="hidden w-60 shrink-0 lg:flex lg:flex-col">
          {/* 고정 목차는 부모 끝까지 따라오므로, 광고 위쪽만 차지하는 영역으로 감싸 광고와 겹치지 않게 한다. */}
          <div className="flex-1">
          <aside
              className="sticky top-[72px] h-[calc(100vh-72px)] pl-4 z-40 pb-[120px]"
          >
            <div className="relative h-full">
              {/* Scrollable 목차 영역 */}
              <div
                  ref={scrollRef}
                  className="overflow-y-auto h-full pr-2 scrollbar-hide"
                  onScroll={handleScroll}
              >
                <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                  <ListTree className="h-4 w-4 text-gray-500" aria-hidden />
                  목차
                </p>
                <ul className="border-l border-gray-200 pb-12 text-sm">
                  {toc.map((item) => {
                    const active = item.id === activeId;
                    return (
                        <li key={item.id}>
                          <a
                              href={`#${item.id}`}
                              data-toc-id={item.id}
                              className={`-ml-px block border-l-2 py-1 leading-snug transition-colors ${
                                  item.level === 3 ? 'pl-6 text-[13px]' : 'pl-3'
                              } ${
                                  active
                                      ? 'border-blue-600 font-semibold text-blue-600'
                                      : `border-transparent hover:border-gray-400 hover:text-gray-900 ${
                                          item.level === 3 ? 'text-gray-500' : 'text-gray-700'
                                      }`
                              }`}
                          >
                            {item.text}
                          </a>
                        </li>
                    );
                  })}
                </ul>
              </div>

              {/* 아래에 목차가 더 있으면 흐리게 표시한다 */}
              {showScrollHint && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-white to-transparent" />
              )}
            </div>
          </aside>
          </div>
          <div className="pl-4 pt-10">
            <SidebarMultiplexAd />
          </div>
          </div>


        </div>
        <Link
            href="/post"
            className="fixed bottom-6 right-6 z-50 bg-white border border-gray-300 rounded-lg shadow-md p-3 hover:shadow-lg transition lg:hidden"
            aria-label="목록으로 가기"
        >
          <List className="w-6 h-6 text-gray-800"/>
        </Link>
        <CatNav
            items={[
              { label: '목록으로', href: '/post', icon: <List className="h-4 w-4" /> },
              { label: '홈으로', href: '/', icon: <Home className="h-4 w-4" /> },
            ]}
        />
      </>
  );
}
