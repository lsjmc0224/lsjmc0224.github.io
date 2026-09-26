# 설치와 실행

## 실행 환경

현재 워크스페이스는 Windows와 Python 3.11 환경을 사용합니다. Python 실행 파일은 `E:/OHT/SOMOS_SIMULATOR/.venv/Scripts/python.exe`입니다.

새 환경에서는 `SOMOS_SIMULATOR/requirements.txt`로 의존성을 설치합니다.

```powershell
Set-Location E:/OHT/SOMOS_SIMULATOR
py -3.11 -m venv .venv
& .venv/Scripts/python.exe -m pip install -r requirements.txt
```

공장 입력 파일은 [설정](03-assumptions.md)의 6개 항목을 준비합니다. 현재 워크스페이스에는 기본 입력이 연결돼 있습니다.

## 첫 실행

PowerShell에서 다음 명령을 실행합니다. OHT 20대로 600초의 공장 동작을 계산합니다.

```powershell
Set-Location E:/OHT
$python = 'E:/OHT/SOMOS_SIMULATOR/.venv/Scripts/python.exe'
$runner = 'SOMOS_SIMULATOR/experiments/scripts/run_smt2020_validation.py'
$out = 'SOMOS_SIMULATOR/experiments/results/run_' + (Get-Date -Format yyyyMMdd_HHmmss)

& $python -B $runner `
  --construction factory --profile full --mode whole `
  --horizon 600 --oht-count 20 `
  --static-eta-cache --indexed-reservations `
  --traffic-diagnostics --output $out
```

실행이 끝나면 `$out`의 `audit.json`과 `lot_metrics.json`을 확인합니다. 오류가 발생하면 `failure.json`에 원인이 저장됩니다.

## 자주 바꾸는 설정

- **1시간 계산**: `--horizon 3600`
- **24시간 계산**: `--horizon 86400`
- **OHT 30대 사용**: `--oht-count 30`
- **난수 파일 사용**: `--seeds-json docs/simulator/examples/seeds_oht43.json`
- **입력 파일 지정**: `--factory-inputs-json docs/simulator/examples/factory_inputs.example.json`

실행 시간은 시뮬레이션 안의 초를 뜻합니다. 결과 폴더는 실행할 때마다 새 이름을 사용합니다.

## 실행 오류

| 상황 | 확인할 내용 |
|---|---|
| 출력 폴더가 이미 존재함 | `--output`을 새 경로로 지정합니다. |
| 입력 파일을 찾을 수 없음 | 입력 묶음의 상대경로와 실제 파일 위치를 확인합니다. |
| 시간 설정 오류 | `horizon`을 양의 100초 배수로 지정합니다. |
| 초기 lot를 수용할 수 없음 | 초기 상태와 입력·보관소 용량을 확인합니다. |
| 난수 설정 오류 | 키 이름, 정수 범위, `initialization=1`을 확인합니다. |

[전체 설정 보기](03-assumptions.md) · [Python에서 사용하기](06-reproduction.md)
