# FastAPI Service

A small FastAPI scaffold for the Interactive UI Report workspace.

## Install dependencies

```bash
cd fastapi_service
pip install -r requirements.txt
```

## Run locally

```bash
cd fastapi_service
python -m uvicorn app:app --host 127.0.0.1 --port 8765 --reload
```

On Windows PowerShell, you can also run:

```powershell
.\run_fastapi.ps1
```

Use port `8765` for this FastAPI service. Port `8000` may already be used by the Spring Boot backend.

## Run tests

```bash
cd fastapi_service
pytest
```

## Check that it is working

Open the API docs:

```text
http://127.0.0.1:8765/docs
```

Check the health endpoint:

```text
http://127.0.0.1:8765/health
```

Check a sample item:

```text
http://127.0.0.1:8765/items/1
```
