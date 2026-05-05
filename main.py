import uvicorn

from app.config import get_settings


if __name__ == "__main__":
    settings = get_settings()
    uvicorn.run(
        "app.app:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.app_env == "local",
    )
