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

새 노트용 TypeScript 템플릿과 작성 가이드는 [`prototypes/visual-notes/`](./prototypes/visual-notes/README.md)에 있다. 초기 HTML 시안도 같은 폴더에 보관한다.
