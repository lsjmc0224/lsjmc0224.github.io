# Python API

주요 모듈은 `SOMOS_SIMULATOR/research/smt2020/`에 있습니다. 다음 예제는 `E:/OHT/SOMOS_SIMULATOR`에서 실행합니다.

## 공장 생성과 실행

```python
from research.smt2020.full_factory import build

plant = build(horizon=600, oht_count=20)
plant.advance(100)
state = plant.observe()
print(state["time"], len(state["lots"]))

plant.advance(600)
result = plant.result()
print(result["summary"])
```

### `build(horizon, oht_count, seeds=None, *, inputs=None)`

설비, lot, OHT와 사건 시계를 만들고 `PlantSession`을 반환합니다.

| 인자 | 설명 |
|---|---|
| `horizon` | 종료 시각. 초 단위, 양의 100초 배수 |
| `oht_count` | OHT 수 |
| `seeds` | 이름별 난수 설정 딕셔너리. 생략 시 기본값 |
| `inputs` | `FactoryInputs` 객체. 생략 시 기본 입력 파일 사용 |

독립 실행은 각각 별도 프로세스에서 생성합니다.

## `PlantSession`

| 메서드 | 동작 / 반환값 |
|---|---|
| `advance(until)` | 지정한 시각까지 진행하고 상태를 동기화합니다. `None` 반환 |
| `observe()` | 현재 상태의 독립된 딕셔너리 사본을 반환합니다. |
| `open_epoch()` | 현재 관측과 변경용 토큰을 반환합니다: `epoch`, `observation` |
| `apply(epoch, **action)` | 토큰에 연결된 상태에 작업 변경을 적용하고 적용 기록을 반환합니다. |
| `result()` | 종료 시각에 도달한 뒤 전체 결과의 사본을 반환합니다. |

`advance()`는 현재 시각부터 `horizon`까지의 시간을 받습니다. `observe()`에서 lot, 설비, 차량, 대기열 상태를 읽습니다. lot의 `mutable`은 변경 가능 여부, `freeze_reason`은 고정된 이유입니다.

## 작업 순서 변경

```python
from research.smt2020.queue_executor import QueueExecutor

# plant.advance(100)으로 진행한 상태에서 호출
executor = QueueExecutor(plant.driver.production.model, "EDD")
epoch = plant.open_epoch()
action = executor(epoch["observation"])
applied = plant.apply(epoch["epoch"], **action)
```

### `QueueExecutor(model, rule, *, groups=None, k=2)`

관측한 대기열에 지정한 순서 규칙을 적용합니다. `groups`로 설비군 범위를 지정할 수 있으며, `k`는 ATC 계산에 사용하는 양수 계수입니다.

- `executor(snapshot)` → `apply()`에 전달할 변경 딕셔너리.
- `executor.plan(snapshot)` → 계산한 점수와 변경 내용을 포함한 딕셔너리. 변경 내용은 `action` 키에 있습니다.

### `apply()`의 변경 항목

| 인자 | 기능 |
|---|---|
| `queue_orders` | 설비의 현재 대기열 순서 지정 |
| `destination_orders` | 작업별 목적 설비 선택 순서 지정 |
| `machine_group_orders` | 설비군의 목적 설비 우선순위 지정 |
| `operation_priorities` | 작업별 우선순위 지정 |
| `start_targets` | 작업별 가장 이른 착수 시각 지정 |

인자를 생략하면 현재 계획을 유지합니다. 토큰은 성공한 변경에 한 번 사용하며, 상태가 바뀌면 새 토큰을 발급받습니다. 대기열 순서를 지정할 때는 해당 대기열의 모든 작업을 중복 없이 포함합니다. 잘못된 변경은 적용 전에 거부됩니다.

## 사용자 입력

```python
from pathlib import Path
import json
from research.smt2020.factory_inputs import FactoryInputs
from research.smt2020.full_factory import build

root = Path.cwd().parent  # E:/OHT/SOMOS_SIMULATOR에서 실행
spec = root / "docs/simulator/examples/factory_inputs.example.json"
paths = json.loads(spec.read_text(encoding="utf-8"))
inputs = FactoryInputs.capture({name: root / path for name, path in paths.items()})
plant = build(horizon=600, oht_count=20, inputs=inputs)
```

`capture(paths)`는 파일 경로와 체크섬을 고정합니다. `load()`는 파일을 읽고 파싱한 딕셔너리를 반환합니다. `manifest()`는 경로와 체크섬 정보를 반환합니다.

## 결과 지표 계산

```python
from research.smt2020.evaluation import evaluate_lots
from research.smt2020.transport_evaluation import evaluate_transport

lot_metrics = evaluate_lots(result, window_start=0)
transport_metrics = evaluate_transport(result, window_start=0)
```

`window_start`는 집계를 시작할 시각입니다. 입력은 `plant.result()`의 전체 결과이며 반환값은 지표 딕셔너리입니다.
