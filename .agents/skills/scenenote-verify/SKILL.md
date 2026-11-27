---
name: scenenote-verify
description: SceneNote 코드 변경의 기능별 테스트와 완료 검사를 실행하고 결과·로그를 확인한다. 문서·스킬·Git 훅 변경에는 해당 경로와 도구를 검증한다.
---

# SceneNote 로컬 검증

[변경 종류별 검증](../../../README.md#변경-종류별-검증)과 해당 명세의 테스트 표에 맞춰 검사한다. 작업 중에는 변경 함수·사용처의 테스트만 선택하고, 기능 코드 완료 시 전체 테스트·타입·린트와 명세별 검사를 실행한다. 같은 변경·범위에서 통과한 검사는 추가 수정이나 미해결 문제가 없으면 반복하지 않고 결과를 재사용한다.

저장소 루트에서 실행한다. `--tests`는 실제 관련 파일로 바꾼다. 후보는 `rg --files src scripts supabase/functions -g '*.test.ts'`로 찾는다. 아래는 이 Mac의 정상 Node 경로이며, PATH가 정상이면 `--node-bin`과 경로를 생략한다.

```sh
verify=.agents/skills/scenenote-verify/scripts/verify.py
python3 "$verify" --node-bin /opt/homebrew/opt/node@24/bin --tests src/utils/pinCache.test.ts --only test
python3 "$verify" --node-bin /opt/homebrew/opt/node@24/bin --only test typecheck lint
```

선택 테스트에 타입·린트도 포함하려면 첫 명령의 `--only test`를 생략한다. 실행 전 확인에는 `--plan`을 쓴다. 옵션·실패·로그는 필요할 때 [검증 도구 안내](../../../README.md#로컬-검증-도구)의 해당 항목만 확인한다.

문서·스킬·훅만 변경하면 위 앱 검사 대신 검증표의 경로·도구 검사를 적용한다. 설치 여부와 실행 근거는 [Git 커밋 검사](../../../README.md#git-커밋-검사)에서 구분한다.
