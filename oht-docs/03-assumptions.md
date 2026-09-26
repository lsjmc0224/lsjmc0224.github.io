# 설정과 커스터마이징

실행 명령의 옵션으로 실행 시간, 차량 수, 난수를 바꿀 수 있습니다. 생산 데이터와 공간을 바꿀 때는 입력 파일 묶음을 지정합니다.

## 실행 옵션

| 옵션 | 값 / 사용법 |
|---|---|
| `--construction factory` | 공장 모델을 선택합니다. |
| `--profile full` | 전체 공정 실행을 선택합니다. |
| `--mode whole` | 지정한 종료 시각까지 한 번에 실행합니다. |
| `--horizon 600` | 종료 시각. 양수이며 100초의 배수입니다. |
| `--oht-count 20` | 생성할 OHT 수. 1~500 범위이며 입력의 차량 수 이하입니다. |
| `--output 경로` | 새 결과 폴더를 지정합니다. |
| `--seeds-json 경로` | 난수 설정 JSON을 읽습니다. |
| `--factory-inputs-json 경로` | 사용자 입력 파일 묶음을 읽습니다. |
| `--static-eta-cache` | 정적인 이동 시간 계산을 재사용합니다. |
| `--indexed-reservations` | 공간 예약 조회를 가속합니다. |
| `--traffic-diagnostics` | 종료 시점의 교통 상태를 저장합니다. |

OHT 30대, 3,600초 실행은 시작 명령에서 `--oht-count 30 --horizon 3600`으로 바꾸면 됩니다.

## 난수 설정

[`seeds_oht43.json`](examples/seeds_oht43.json)을 지정하면 OHT의 난수만 바뀝니다. 생략한 항목은 기본값을 사용합니다.

```json
{"oht": 43}
```

| 항목 | 기본값 | 용도 |
|---|---:|---|
| `oht` | 42 | 차량 동작 |
| `entry` | 42 | 입구 배정 |
| `availability` | 42 | 고장·정비 |
| `duration` | 43 | 처리 시간 추출 |
| `initialization` | 1 | 초기 lot 이력 구성 |
| `sampling` | 2 | 공정 수행 여부 |
| `rework` | 3 | 재작업 여부 |

값은 0 이상, 2³² 미만의 정수입니다. 제공된 초기 상태 파일은 `initialization=1`을 사용합니다.

## 생산·공간 입력 변경

[`factory_inputs.example.json`](examples/factory_inputs.example.json)을 복사하고 원하는 파일 경로를 지정합니다. 모든 경로는 `E:/OHT` 기준 상대경로입니다.

| 키 | 파일 내용 |
|---|---|
| `graph` | 레일, 포트, 설비 위치와 차량 배치 |
| `snapshot` | 시작 시점의 lot 위치와 보관 상태 |
| `model` | 제품, 공정 순서, 설비군 |
| `auxiliary` | 준비 작업, 고장·정비 등의 부속 데이터 |
| `lots` | 초기 lot와 신규 투입 정보 |
| `capacities` | 설비 입력·출력 대기열 용량 |

명령에 `--factory-inputs-json 사용자파일.json`을 추가합니다. 경로는 워크스페이스 안에 있어야 하며 6개 키를 모두 지정합니다.

**대기열 용량 변경:** 용량 파일을 복사한 뒤 `4 → groups → 설비군 → input_lots / output_lots`를 수정하고, 입력 묶음의 `capacities`를 복사본 경로로 바꿉니다. 초기 lot가 들어갈 공간과 배치에 필요한 공간을 확보해야 합니다.

**lot 수 변경:** `lots`의 신규 투입 정보와 `snapshot`의 초기 lot 상태를 수정합니다. lot 수만 지정하는 CLI 옵션은 없습니다. 제품·공정·설비 참조와 위치 정보를 함께 맞춥니다.

## 작업 순서 규칙

`--mode fixed_executor --executor EDD`처럼 지정하면 100초 간격으로 입력 대기열 순서를 계산합니다.

| 규칙 | 우선 처리 기준 |
|---|---|
| `EDD` | 빠른 납기 |
| `SPT` | 짧은 현재 공정 처리 시간 |
| `ATC_LOCAL` | 납기 여유와 현재 공정 처리 시간을 결합한 점수 |
| `CR_EXPECTED_ROUTE` | 납기까지 남은 시간을 예상 잔여 공정 시간으로 나눈 값 |
