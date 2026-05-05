FROM python:3.13-slim

WORKDIR /app

COPY pyproject.toml README.md ./
COPY app ./app
COPY main.py ./
COPY alembic.ini ./
COPY alembic ./alembic
COPY frontend.py ./

RUN pip install --no-cache-dir .

CMD ["uvicorn", "app.app:app", "--host", "0.0.0.0", "--port", "8000"]
