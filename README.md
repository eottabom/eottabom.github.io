# eottabom.github.io

개인 기술 블로그 프로젝트다.

## 실행 방법

```bash
npm install
npm run dev
```

## 지식 그래프 검증과 개념 분류

```bash
# 지식 그래프 데이터 검증
npm run check:knowledge

# 로컬 Gemma(OpenAI 호환 API)로 글 1편 또는 최근 글 개념 분류 제안 확인 (파일 미수정)
npm run classify:knowledge -- --article <게시글-id> --dry-run
npm run classify:knowledge -- --latest --dry-run

# 미분류 글 전체 또는 블로그 전체 글 재분류 (merge 정책: append | replace)
npm run classify:knowledge -- --unmapped --apply --merge append
npm run classify:knowledge -- --all --apply --merge replace
```

## Visual Notes

`/visual-notes/`에서 블로그 글의 핵심을 짧은 카드로 볼 수 있다. 첫 노트는 Spring Boot Warm-up 글을 설명하며, 원문으로 이어진다. 노트는 `lib/visual-notes/notes/`에 한 파일씩 있고, `lib/visual-notes/index.ts`에 등록하면 목록, 상세 페이지, sitemap에 반영된다. 공통 재생기는 `components/visual-notes/VisualNotePlayer.tsx`에 있다.

새 노트용 TypeScript 템플릿과 작성 가이드는 [`prototypes/visual-notes/`](./prototypes/visual-notes/README.md)에 있다. 초기 HTML 시안도 같은 폴더에 보관한다.
