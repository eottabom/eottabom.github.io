import type { VisualNote } from '../types';

// 새 노트 만드는 법
// 1. 이 파일을 복사해 notes/<노트-slug>.ts 로 저장하고, 변수 이름(noteTemplate)을 바꾼다.
// 2. 대괄호 안의 문구와 수치를 원문을 보고 모두 바꾼다.
// 3. lib/visual-notes/index.ts 의 visualNotes 배열에 한 줄 추가한다.
//
// 필드 요약
// - label: 카드 왼쪽 위 작은 글씨. "01 / 주제" 처럼 번호와 짧은 주제. 프레임끼리 겹치면 안 된다.
// - heading, emphasis, ending: 카드 제목 세 줄. emphasis 가 굵게 강조된다. ending 은 없어도 된다.
// - lead: 제목 아래 한두 문장 설명.
// - items: list, flow 는 2~3개 항목, metrics 는 비교할 값 2개. 같은 카드 안에서 item.label 은 겹치면 안 된다.
// - item.icon: 선택 사항. database, redis, code, external, shield, lock, load, timeout, stop, continue 중 내용에 맞는 그림을 고른다.
// - note: 카드 아래 보충 한 문장. 수치 카드에서는 측정 조건과 대가를 적는다.
// - kind: cover(표지), list(항목), flow(순서), metrics(수치 비교)
// - visual: bars 는 items[].title 을 숫자로 읽어 막대를 그리므로 "1,000" 처럼 쉼표를 넣지 않는다.
//   다른 그림에는 Warm-up 예시 문구가 들어 있다. 새 주제의 그림은 VisualNoteScene 에 추가하고, 맞는 그림이 없으면 visual 을 뺀다.
// - tone: sand, cream, peach, mint, dark. 같은 tone 이 연달아 나오지 않게 섞는다.
// - duration: 밀리초. 항목이 0.5초 간격으로 나타나므로 표지 4000, 항목 2개 5500, 3개나 수치 카드 6000~6500.
export const noteTemplate: VisualNote = {
    slug: 'replace-with-note-slug',
    title: '[독자의 질문으로 시작하는 제목?]',
    subtitle: '[무엇을 알게 되는지 쉬운 한 문장. ~요 말투]',
    category: '[원문 분야]',
    sourceSlug: 'replace-with-post-slug',
    frames: [
        { label: '[분야] / [주제]', heading: '[질문의 앞부분]', emphasis: '[질문의 핵심?]', kind: 'cover', tone: 'sand', duration: 4000, image: '/img/visual-notes/eottanyang-laptop.png' },
        { label: '01 / [문제]', heading: '[문제가 생기는 상황]', emphasis: '[겉으로 보이는 문제]', lead: '[독자가 겪는 일을 일상적인 말로]', kind: 'list', tone: 'cream', duration: 5500, items: [
            { label: '[짧은 단어]', title: '[일어나는 일]', detail: '[짧은 구체적 예시]' },
            { label: '[짧은 단어]', title: '[일어나는 일]', detail: '[짧은 구체적 예시]' },
        ] },
        { label: '02 / [원인]', heading: '[원인의 앞부분]', emphasis: '[핵심 원인]', lead: '[용어를 일상어로 먼저 풀고, 필요하면 원래 이름을 덧붙인다]', kind: 'flow', tone: 'mint', duration: 6000, items: [
            { label: '1', title: '[첫 단계]', detail: '[짧은 설명]' },
            { label: '2', title: '[다음 단계]', detail: '[짧은 설명]' },
            { label: '3', title: '[결과]', detail: '[짧은 설명]' },
        ], note: '[그래서 독자에게 어떤 일이 생기는지 한 문장]' },
        { label: '03 / [해결 방법]', heading: '[해결의 앞부분]', emphasis: '[한 줄 해결책]', lead: '[방법을 한 문장으로]', kind: 'list', tone: 'peach', duration: 5500, items: [
            { label: '[방법]', title: '[무엇을 하나]', detail: '[어떻게 하나]' },
            { label: '[효과]', title: '[무엇이 좋아지나]', detail: '[왜 좋아지나]' },
        ] },
        { label: '04 / [확인한 결과]', heading: '[무엇이]', emphasis: '[이전 → 이후 단위]', lead: '[무엇을 몇 번 어떻게 비교했나]', kind: 'metrics', tone: 'mint', duration: 6000, visual: 'bars', items: [
            { label: '[이전]', title: '[숫자만]', detail: '[단위]' },
            { label: '[이후]', title: '[숫자만]', detail: '[단위]' },
        ], note: '[측정 환경, 중앙값 여부, 그 대신 늘어난 비용]' },
        { label: '05 / [주의할 점]', heading: '[적용할 때]', emphasis: '[기억할 한 줄]', lead: '[왜 조심해야 하나]', kind: 'list', tone: 'cream', duration: 6000, items: [
            { label: '[짧은 단어]', title: '[조건이나 주의점]', detail: '[구체적으로 어떻게]' },
            { label: '[짧은 단어]', title: '[조건이나 주의점]', detail: '[구체적으로 어떻게]' },
        ] },
    ],
};
