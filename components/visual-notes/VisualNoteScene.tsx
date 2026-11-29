import type { JSX, ReactNode } from 'react';
import {
    AlertTriangle, Ban, Code2, Cpu, Database, FileCode2, Globe2,
    Hourglass, Layers, ListFilter, ListTodo, MousePointerClick, Play, Plug,
    Repeat2, Search, Send, Server, ShieldCheck, User, Zap, type LucideIcon,
} from 'lucide-react';
import type { VisualNoteFrame, VisualNoteVisual } from '../../lib/visual-notes';
import styles from './VisualNotePlayer.module.css';

interface Props {
    frame: VisualNoteFrame;
}

const GREEN = '#3e7059';
const ORANGE = '#a96f54';
const PALE = '#d9e8dc';
const INK = '#294b3b';
const MUTED = '#68766d';
// dark 카드 위에서 쓰는 밝은 초록. 카드 위쪽 라벨 색과 같다.
const LIGHT_GREEN = '#b5d7bd';

// 그림마다 실제로 그린 영역만 보여 준다. 400x160 을 통째로 쓰면 빈 위아래 여백까지 높이에 들어가서,
// 항목이 많아 그림 칸이 낮아진 카드에서 글자가 6px 대로 줄어든다. 그림을 고치면 y 범위도 같이 맞춘다.
const VIEW_BOX: Record<VisualNoteVisual, string> = {
    latency: '0 12 400 148',
    deferred: '0 17 400 101',
    classload: '0 48 400 102',
    routes: '0 3 400 153',
    once: '0 14 400 150',
    warmup: '0 17 400 101',
    gate: '0 8 400 150',
    http: '0 48 400 100',
    bars: '0 25 400 131',
    target: '0 9 400 142',
    repeat: '0 16 400 100',
    safety: '0 36 400 106',
    failure: '0 9 400 142',
};

interface SceneBoxContent {
    title: string;
    subtitle?: string;
    warning?: boolean;
    icon?: LucideIcon;
}

const box = (x: number, y: number, width: number, content: SceneBoxContent): JSX.Element => (
    <g>
        <rect x={x} y={y} width={width} height="58" rx="12" fill={content.warning ? '#f2e4d9' : '#e5efe6'} stroke={content.warning ? ORANGE : GREEN} strokeWidth="2" />
        {content.icon && <content.icon x={width < 90 ? x + width / 2 - 12 : x + 8} y={width < 90 ? y + 5 : y + 16} width={width < 90 ? 24 : 26} height={width < 90 ? 24 : 26} color={content.warning ? ORANGE : GREEN} strokeWidth={2.1} />}
        <text x={x + width / 2 + (content.icon && width >= 90 ? 14 : 0)} y={width < 90 ? y + 49 : content.subtitle ? y + 27 : y + 36} textAnchor="middle" fill={INK} fontSize={width < 90 ? 13 : 14} fontWeight="800">{content.title}</text>
        {content.subtitle && <text x={x + width / 2 + (content.icon ? 14 : 0)} y={y + 46} textAnchor="middle" fill={MUTED} fontSize="12">{content.subtitle}</text>}
    </g>
);

interface RouteTargetProps {
    y: number;
    title: string;
    path: string;
    icon: LucideIcon;
    isRedis?: boolean;
}

const routeTarget = ({ y, title, path, icon: Icon, isRedis = false }: RouteTargetProps): JSX.Element => (
    <g>
        <rect x="244" y={y} width="135" height="43" rx="10" fill={isRedis ? '#f2e4d9' : PALE} stroke={isRedis ? ORANGE : GREEN} strokeWidth="2" />
        <Icon x="251" y={y + 9} width={25} height={25} color={isRedis ? '#b94232' : GREEN} strokeWidth={2.1} />
        <text x="282" y={y + 19} fill={INK} fontSize="13" fontWeight="800">{title}</text>
        <text x="282" y={y + 35} fill={MUTED} fontSize="12">{path}</text>
    </g>
);

// 화살표 머리 길이(그림 좌표). marker 의 삼각형이 x 1~9 이고 1 단위가 1.4px 이라 11.2 다.
const ARROW_HEAD = 11.2;

// 선을 머리 뒤쪽까지만 그리고, 머리는 그 끝에서 시작해 (x2, y2) 에 끝이 닿게 한다.
// 선을 끝점까지 그리면 둥근 선 끝이 뾰족한 머리 밖으로 삐져나온다.
const arrow = (x1: number, y1: number, x2: number, y2: number, onDark = false): JSX.Element => {
    const length = Math.hypot(x2 - x1, y2 - y1);
    const ratio = Math.max(0, length - ARROW_HEAD) / length;
    const endX = x1 + (x2 - x1) * ratio;
    const endY = y1 + (y2 - y1) * ratio;
    return <path d={`M ${x1} ${y1} L ${endX} ${endY}`} fill="none" stroke={onDark ? LIGHT_GREEN : GREEN} strokeWidth="4" strokeLinecap="round" markerEnd={onDark ? 'url(#scene-arrow-light)' : 'url(#scene-arrow)'} />;
};

export default function VisualNoteScene({ frame }: Props) {
    if (!frame.visual) {
        return null;
    }

    const items = frame.items ?? [];
    const isDark = frame.tone === 'dark';
    const label = (x: number, y: number, value: string): JSX.Element => (
        <text x={x} y={y} textAnchor="middle" fill={isDark ? '#f8f6ec' : INK} fontSize="14" fontWeight="800">{value}</text>
    );
    let drawing: ReactNode = null;

    switch (frame.visual) {
        case 'latency':
            drawing = <>
                {label(44, 49, '첫 요청')}
                {box(90, 18, 112, { title: '처음 준비', warning: true, icon: Hourglass })}
                {arrow(207, 47, 244, 47)}
                {box(251, 18, 112, { title: '요청 처리', icon: Zap })}
                {label(44, 126, '다음 요청')}
                {box(90, 96, 112, { title: '요청 처리', icon: Zap })}
                <text x="226" y="131" fill={MUTED} fontSize="12">준비한 경로를 다시 사용</text>
            </>;
            break;
        case 'deferred':
            drawing = <>
                {box(10, 54, 104, { title: '서버 시작', icon: Server })}
                {arrow(119, 83, 145, 83)}
                {box(152, 54, 104, { title: '첫 요청', warning: true, icon: User })}
                {arrow(261, 83, 287, 83)}
                {box(294, 54, 96, { title: 'DB 연결', warning: true, icon: Database })}
                {label(200, 35, '연결 비용을 첫 사용자가 기다림')}
            </>;
            break;
        case 'classload':
            drawing = <>
                {box(10, 54, 104, { title: '요청', icon: Send })}
                {arrow(119, 83, 145, 83)}
                {box(152, 54, 104, { title: '코드 읽기', subtitle: '클래스 로딩', warning: true, icon: FileCode2 })}
                {arrow(261, 83, 287, 83)}
                {box(294, 54, 96, { title: '실행', icon: Cpu })}
                {label(200, 140, '처음 쓰는 코드를 메모리에 올린 뒤 실행')}
            </>;
            break;
        case 'routes':
            drawing = <>
                {box(14, 51, 104, { title: 'API 경로', icon: MousePointerClick })}
                <path d="M118 80 H194 M194 31 V129 M194 31 H244 M194 80 H244 M194 129 H244" fill="none" stroke={GREEN} strokeWidth="3" strokeLinecap="round" />
                {routeTarget({ y: 9, title: 'DB', path: '/users/1', icon: Database })}
                {routeTarget({ y: 58, title: 'Redis', path: '/products/1', icon: Layers, isRedis: true })}
                {routeTarget({ y: 107, title: '외부 서비스', path: '/external', icon: Globe2 })}
            </>;
            break;
        case 'once':
            drawing = <>
                {box(18, 20, 170, { title: '첫 연결과 코드 읽기', subtitle: '한 번 준비', icon: Plug })}
                <circle cx="218" cy="49" r="15" fill={GREEN} /><path d="M211 49 L217 55 L226 43" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" />
                {label(292, 54, '한 번이면 끝')}
                {box(18, 100, 170, { title: 'JIT 컴파일', subtitle: '반복 실행하며 진행', warning: true, icon: Cpu })}
                <circle cx="218" cy="129" r="15" fill={ORANGE} />
                <Repeat2 x="209" y="120" width={18} height={18} color="white" strokeWidth={2.6} />
                {label(292, 134, '여러 번 반복')}
            </>;
            break;
        case 'warmup':
            drawing = <>
                {box(10, 54, 104, { title: '서버 시작', icon: Server })}
                {arrow(119, 83, 145, 83)}
                {box(152, 54, 104, { title: '미리 호출', subtitle: '첫 비용 처리', warning: true, icon: Zap })}
                {arrow(261, 83, 287, 83)}
                {box(294, 54, 96, { title: '실제 요청', icon: User })}
                {label(200, 35, '사용자 요청 전에 한 번 실행')}
            </>;
            break;
        case 'gate':
            drawing = <>
                {label(195, 24, 'Ready 전')}
                {box(10, 14, 130, { title: '밖의 요청', icon: User })}
                <path d="M145 43 H245" fill="none" stroke={ORANGE} strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
                <circle cx="195" cy="43" r="13" fill={ORANGE} />
                <path d="M190 38 L200 48 M200 38 L190 48" stroke="white" strokeWidth="3" strokeLinecap="round" />
                {box(250, 14, 140, { title: 'Warm-up 중', subtitle: '자기 API 호출', warning: true, icon: Zap })}
                {label(195, 110, 'Ready 후')}
                {box(10, 96, 130, { title: '밖의 요청', icon: User })}
                {arrow(145, 125, 243, 125, isDark)}
                {box(250, 96, 140, { title: 'Ready', subtitle: '요청 받기 시작', icon: Server })}
            </>;
            break;
        case 'http':
            drawing = <>
                {box(2, 54, 78, { title: 'HTTP', icon: Send })}
                {arrow(85, 83, 105, 83)}
                {box(111, 54, 78, { title: '필터', icon: ListFilter })}
                {arrow(194, 83, 214, 83)}
                {box(220, 54, 78, { title: '컨트롤러', icon: Code2 })}
                {arrow(303, 83, 323, 83)}
                {box(329, 54, 68, { title: 'DB', warning: true, icon: Database })}
                {label(200, 138, '자기 API를 호출하면 앞단 코드도 지나감')}
            </>;
            break;
        case 'bars': {
            const values = items.slice(0, 2).map((item) => Number(item.title));
            const maximum = Math.max(...values, 1);
            drawing = <>
                {items.slice(0, 2).map((item, index) => {
                    const y = 31 + index * 70;
                    // 값이 아주 작아도 막대가 보이도록 최소 폭을 두고, 모서리 반지름은 폭의 절반을 넘지 않게 한다.
                    const width = Math.max(12, values[index] / maximum * 220);
                    const color = index === 0 ? ORANGE : GREEN;
                    return <g key={item.label}>
                        <text x="22" y={y + 16} fill={INK} fontSize="13" fontWeight="700">{item.label}</text>
                        {/* 카드 배경과 구분되도록 흰 바탕과 옅은 테두리로 막대 틀을 그린다. */}
                        <rect x="130" y={y} width="220" height="23" rx="9" fill="rgba(255, 255, 255, .75)" stroke="rgba(37, 69, 57, .2)" strokeWidth="1" />
                        <rect x="130" y={y} width={width} height="23" rx={Math.min(9, width / 2)} fill={color} />
                        <text x="352" y={y + 45} textAnchor="end" fill={color} fontSize="15" fontWeight="800">{item.title}{item.detail}</text>
                    </g>;
                })}
            </>;
            break;
        }
        case 'target':
            drawing = <>
                {box(10, 51, 142, { title: '고를 API', subtitle: '첫 요청이 느린 경로', icon: Search })}
                <path d="M152 80 H192 M192 45 V115 M192 45 H229 M192 115 H229" fill="none" stroke={GREEN} strokeWidth="3" strokeLinecap="round" />
                {box(229, 15, 158, { title: '첫 연결', subtitle: 'DB, Redis, 다른 서비스', warning: true, icon: Plug })}
                {box(229, 87, 158, { title: '처음 실행', subtitle: '읽을 코드가 많은 곳', warning: true, icon: FileCode2 })}
            </>;
            break;
        case 'repeat':
            drawing = <>
                {box(12, 52, 150, { title: '1회 호출', subtitle: 'Ready까지 3.10초', icon: Play })}
                {arrow(167, 81, 222, 81)}
                {box(229, 52, 159, { title: '1,000회 호출', subtitle: 'Ready까지 7.73초', warning: true, icon: Repeat2 })}
                {label(200, 35, '반복할수록 시작 시간이 늘어남')}
            </>;
            break;
        case 'safety':
            drawing = <>
                {box(14, 42, 172, { title: '조회 API', subtitle: '데이터를 바꾸지 않음', icon: ShieldCheck })}
                <circle cx="100" cy="121" r="15" fill={GREEN} />
                <path d="M93 121 L99 127 L109 115" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" />
                {box(214, 42, 172, { title: '상태 변경 API', subtitle: '실제 데이터가 바뀜', warning: true, icon: Ban })}
                <circle cx="300" cy="121" r="15" fill={ORANGE} />
                <path d="M294 115 L306 127 M306 115 L294 127" stroke="white" strokeWidth="3" strokeLinecap="round" />
            </>;
            break;
        case 'failure':
            drawing = <>
                {box(10, 51, 150, { title: '호출 실패', subtitle: '응답 없음 또는 오류', warning: true, icon: AlertTriangle })}
                <path d="M160 80 H192 M192 45 V115 M192 45 H229 M192 115 H229" fill="none" stroke={GREEN} strokeWidth="3" strokeLinecap="round" />
                {box(229, 15, 158, { title: '필수 API', subtitle: '시작 중단', warning: true, icon: Ban })}
                {box(229, 87, 158, { title: '선택 API', subtitle: '기록하고 진행', icon: ListTodo })}
            </>;
            break;
    }

    // 막대 그림은 수치가 그림 안에만 있으므로, 화면 읽기 도구가 읽을 수 있게 비교값을 aria-label 로 건넨다.
    // 나머지 그림은 본문 문구를 되풀이하는 장식이라 숨긴다.
    const summary = frame.visual === 'bars'
        ? items.slice(0, 2).map((item) => `${item.label} ${item.title}${item.detail ?? ''}`).join(', ')
        : undefined;

    return <div className={styles.scene} {...(summary ? { role: 'img', 'aria-label': summary } : { 'aria-hidden': true })}>
        <svg className={styles.diagram} viewBox={VIEW_BOX[frame.visual]}aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
            <defs>
                {/* markerUnits 를 생략하면 선 굵기만큼 배로 커진다. 그림 좌표 기준 14px 로 고정한다. */}
                <marker id="scene-arrow" viewBox="0 0 10 10" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" refX="1" refY="5" orient="auto"><path d="M1 1 L9 5 L1 9 Z" fill={GREEN} /></marker>
                <marker id="scene-arrow-light" viewBox="0 0 10 10" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" refX="1" refY="5" orient="auto"><path d="M1 1 L9 5 L1 9 Z" fill={LIGHT_GREEN} /></marker>
                <marker id="scene-arrow-orange" viewBox="0 0 10 10" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" refX="1" refY="5" orient="auto"><path d="M1 1 L9 5 L1 9 Z" fill={ORANGE} /></marker>
            </defs>
            {drawing}
        </svg>
    </div>;
}
