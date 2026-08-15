# 분류 기준 뒤집개

같은 단추 여섯 개를 서로 다른 두 기준으로 직접 분류하고 개수를 세어 보며, 기준에 따라 분류 결과가 달라질 수 있음을 배우는 초등 1~2학년용 수학 웹앱입니다.

## 학습 흐름

1. 색, 모양, 구멍 수, 무늬 중 첫 기준을 고릅니다.
2. 단추 하나와 무리 하나를 버튼으로 선택해 여섯 단추를 나눕니다.
3. 각 무리의 개수를 직접 세어 답합니다.
4. 다른 기준으로 같은 단추를 다시 나누고 개수를 답합니다.
5. 두 분류판에서 단추 하나의 소속이 어떻게 달라졌는지 비교합니다.

드래그, 로그인, 개인정보 입력, 서버 저장, 브라우저 영구 저장, 외부 API를 사용하지 않습니다.

## 실행과 검증

```bash
npm install
npm run dev
npm run test:unit
npm run test:e2e
npm run build
```

- `npm run test:unit`: 분류 규칙, 개수 계산, 전체 학생 흐름을 검사합니다.
- `npm run test:e2e`: 실제 브라우저 완주, 320px 반응형, 새로고침 초기화, 접근성을 검사합니다.
- `npm run build`: Sites 배포용 결과를 만듭니다.

## GitHub Pages

정적 학습 화면은 다음 주소에서 공개됩니다.

<https://wbmaker2.github.io/classification-criteria-flipper/>

Pages 배포용 로컬 빌드는 `npm run build:pages`로 확인할 수 있습니다.

기획 범위와 교육과정 연결은 [MVP 구현 계획](./2026-07-17-classification-criteria-flipper-mvp.md), 수동 확인 항목은 [QA 체크리스트](./docs/qa-checklist.md)를 참고하세요.
