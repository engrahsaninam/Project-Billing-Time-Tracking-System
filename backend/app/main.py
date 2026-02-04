from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db import init_db
from app.routers import auth, billing, projects, time_logs


def create_app() -> FastAPI:
    init_db()

    app = FastAPI(title="Project Billing & Time Tracking API")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(auth.router)
    app.include_router(projects.router)
    app.include_router(time_logs.router)
    app.include_router(billing.router)

    return app


app = create_app()
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db import init_db
from app.routers import auth, billing, projects, time_logs


def create_app() -> FastAPI:
    init_db()

    app = FastAPI(title="Project Billing & Time Tracking API")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(auth.router)
    app.include_router(projects.router)
    app.include_router(time_logs.router)
    app.include_router(billing.router)

    return app


app = create_app()
