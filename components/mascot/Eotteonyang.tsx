import { ReactNode } from 'react';

// 이미지를 바꾸면 v 를 올려서 브라우저 캐시를 비운다.
const VERSION = 3;

type Props = {
  className?: string;
};

// 어떠냥 한 마리. 몸통 위에 감은 눈(ㅡ ㅡ)을 겹쳐 두고 CSS 로 숨쉬기와 깜빡임을 준다.
// 부모에 cat-hover 클래스가 있으면 마우스를 올렸을 때 한 번 뛴다. (styles/globals.css)
export default function Eotteonyang({ className = '' }: Props) {
  return (
    <span className={`cat-jump block ${className}`}>
      <span className="cat-idle relative block h-[104px] w-[81px]">
        <img src={`/img/mascot/eotteonyang-body.webp?v=${VERSION}`} alt="" className="absolute inset-0" draggable={false} />
        <img src={`/img/mascot/eotteonyang-blink.webp?v=${VERSION}`} alt="" className="cat-blink absolute inset-0" draggable={false} />
      </span>
    </span>
  );
}

type SaysProps = {
  children: ReactNode;
  className?: string;
};

// 고양이 오른쪽 위에 말풍선을 붙여 한마디 하게 한다. 말풍선 안에는 링크나 짧은 문장을 넣는다.
export function CatSays({ children, className = '' }: SaysProps) {
  return (
    <div className={`cat-hover flex items-start gap-1 ${className}`}>
      <Eotteonyang className="shrink-0" />
      <div className="relative mt-3 rounded-2xl border border-gray-200 bg-white px-4 py-2.5 text-sm shadow-sm">
        {children}
        {/* 고양이 쪽을 가리키는 말풍선 꼬리 */}
        <span className="absolute -left-1.5 top-4 h-3 w-3 rotate-45 border-b border-l border-gray-200 bg-white" />
      </div>
    </div>
  );
}
