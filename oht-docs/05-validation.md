# 결과 읽기

실행이 끝나면 `--output`으로 지정한 폴더에 JSON 파일이 저장됩니다.

## 먼저 볼 파일

| 파일 | 내용 |
|---|---|
| `audit.json` | 실행 성공 여부, 입력 변경 여부, 계산에 걸린 시간, 결과 요약 |
| `lot_metrics.json` | 완료 lot, 처리 시간과 미완료 lot 지표 |
| `transport_metrics.json` | 운송·대기 시간 지표 |
| `start_manifest.json` | 실행 옵션, 난수, 입력 파일, Python·패키지 버전 |
| `failure.json` | 오류 또는 중단 시의 원인과 실행 시간 |

## 상세 기록

| 파일 | 내용 |
|---|---|
| `result.json` | 공정, 운송, 설비 상태, lot 위치와 사건 이력 |
| `decisions.json` | 실행 중 적용한 작업 변경 |
| `executor_plans.json` | 작업 순서 규칙이 계산한 결과 |
| `change_metrics.json` | 작업 변경량과 결정 시간 |
| `traffic_snapshot.json` | `--traffic-diagnostics` 사용 시의 종료 교통 상태 |
| `factory_inputs.json` | 실제 사용한 입력 파일과 체크섬 |
| `snapshot/` | 실행에 사용한 소스와 입력 사본 |

## 수치 해석

- **완료 lot**: 최종 출구에 배송된 lot 수입니다.
- **공정 완료 수**: 설비에서 완료한 작업 수입니다. 하나의 lot가 여러 작업을 수행합니다.
- **운송 완료 수**: 목적지에 배송된 운송 건수입니다.
- **미완료 lot**: 종료 시각에 공정 또는 운송이 남은 lot입니다.
- **CQT 초과**: 공정 사이의 지정 시간 제한을 넘긴 기록입니다.

초기 lot는 가공 도중의 상태에서 시작할 수 있습니다. 초기 lot와 새로 투입한 lot의 처리 시간은 구분해서 읽습니다.

`result.json`은 장기 실행에서 커질 수 있습니다. 요약 파일부터 확인하세요.
