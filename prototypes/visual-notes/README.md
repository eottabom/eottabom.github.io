# Visual Notes 작성 가이드

Visual Notes 는 블로그 글 하나를 짧은 카드 여러 장으로 풀어 보여 주는 페이지다.

## 파일 위치

| 무엇 | 어디 |
| --- | --- |
| 데이터 형식 | `lib/visual-notes/types.ts` |
| 노트 목록 | `lib/visual-notes/index.ts` |
| 노트 하나 | `lib/visual-notes/notes/<노트 slug>.ts` |
| 새 노트 템플릿 | `lib/visual-notes/notes/_template.ts` |
| 작성 프롬프트 | `PROMPT.md` (로컬 전용, engineering-log 의 `eottabom.github.io/visual-notes-prompt.md` 에 원본) |
| 재생기, 그림 | `components/visual-notes/VisualNotePlayer.tsx`, `VisualNoteScene.tsx` |
| 수정 전 백업 | `prototypes/visual-notes/backup/` |

`note-template.ts`, `index.html`, `template.html` 은 초기 시안이다. 새 노트는 `_template.ts` 를 쓴다.

## 새 노트 추가하기

1. `PROMPT.md` 의 프롬프트에 원문 slug 를 넣어 실행하거나, `_template.ts` 를 복사해 직접 쓴다.
2. `lib/visual-notes/index.ts` 의 `visualNotes` 배열에 새 노트를 추가한다. 목록, 상세 페이지, sitemap 에 같이 반영된다.
3. 원문 도입 info 패널 바로 아래에 tip 패널로 링크를 넣는다. 형식은 `:::tip` 안에 `<a href="/visual-notes/<노트 slug>/">Visual Notes로 핵심 먼저 살펴보기 (클릭)</a>` 한 줄이다.
4. 모바일과 데스크톱에서 제목 줄바꿈, 잘림, 마지막 장의 원문 링크를 확인한다.

## 쓰는 원칙

- 원문을 읽기 전, 처음 보는 사람도 3분 안에 큰 그림을 잡도록 쉽게 쓴다.
- 카드 하나에 생각 하나. 설명하지 않은 용어나 수치를 먼저 쓰지 않는다.
- 문장은 "~요" 말투로 통일한다.
- 수치는 원문 그대로, 측정 조건과 대가를 함께 적는다. 비교는 기준값을 먼저 보여 준다.
- 가운뎃점, em dash, 원 문자는 쓰지 않는다.
- 본문과 도식은 이미지가 아니라 HTML, CSS, SVG 로 그린다. 어떠냥 같은 일러스트만 이미지로 쓴다.
- 항목에 아이콘이 도움이 되면 `item.icon` 을 지정한다. 아이콘 이름은 `lib/visual-notes/types.ts` 에 정의돼 있다.

## 재생기 동작

장 안의 항목은 순서대로 나타나고, 자동 전환, 일시정지, 이전과 다음, 장 선택, 키보드 화살표, 터치 스와이프를 지원한다. 움직임 감소 설정이 켜져 있으면 자동 재생을 하지 않는다. 마지막 장에서 멈추고, 재생 버튼으로 처음부터 다시 볼 수 있다.

## 시안 미리 보기

```bash
python3 -m http.server 8765 --bind 127.0.0.1 --directory prototypes/visual-notes
```
