import { ReactNode, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUp } from 'lucide-react';
import Eotteonyang from './mascot/Eotteonyang';

export type CatNavItem = {
  label: string;
  icon: ReactNode;
  href: string;
  external?: boolean;
};

type Props = {
  items: CatNavItem[];
};

const itemClass =
  'flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900';

// 데스크톱 오른쪽 아래에 고양이를 띄우고, 누르면 말풍선 메뉴를 연다.
// 맨 위로 가기는 모든 페이지에서 공통으로 맨 앞에 둔다.
export default function CatNav({ items }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const scrollToTop = () => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div ref={rootRef} className="fixed bottom-12 right-18 z-50 hidden flex-col items-end lg:flex">
      {open && (
        <div
          role="menu"
          className="relative mb-2 mr-6 w-36 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg"
        >
          <button type="button" role="menuitem" onClick={scrollToTop} className={itemClass}>
            <ArrowUp className="h-4 w-4" />
            맨 위로
          </button>
          {items.map((item) =>
            item.external ? (
              <a
                key={item.label}
                role="menuitem"
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={itemClass}
              >
                {item.icon}
                {item.label}
              </a>
            ) : (
              <Link key={item.label} role="menuitem" href={item.href} className={itemClass}>
                {item.icon}
                {item.label}
              </Link>
            )
          )}
          {/* 말풍선 꼬리 */}
          <span className="absolute -bottom-1.5 right-8 h-3 w-3 rotate-45 border-b border-r border-gray-200 bg-white" />
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="바로가기 메뉴 열기"
        className="cat-hover group relative rounded-full focus-visible:outline-2 focus-visible:outline-blue-500"
      >
        {/* 마우스를 올리면 무엇을 할 수 있는지 말풍선으로 알려 준다 */}
        {!open && (
          <span className="pointer-events-none absolute -top-9 right-12 whitespace-nowrap rounded-full border border-gray-200 bg-white px-3 py-1 text-xs text-gray-600 opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
            목록, 맨 위로 가기
          </span>
        )}
        <Eotteonyang />
      </button>
    </div>
  );
}
