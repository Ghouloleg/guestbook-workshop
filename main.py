import tomllib
from contextlib import asynccontextmanager
from pathlib import Path

import psycopg
from fastapi import FastAPI
from pydantic import BaseModel

from config import settings


def connect():
    return psycopg.connect(
        host=settings.postgres_host,
        port=settings.postgres_port,
        dbname=settings.postgres_db,
        user=settings.postgres_user,
        password=settings.postgres_password.get_secret_value(),
    )


@asynccontextmanager
async def lifespan(app: FastAPI):
    with connect() as conn:
        conn.execute(
            "CREATE TABLE IF NOT EXISTS messages ("
            "id SERIAL PRIMARY KEY, author TEXT, text TEXT)"
        )
        # Migration 001: old versions can still insert just author and text.
        conn.execute(
            "ALTER TABLE messages ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ"
        )
        conn.execute("ALTER TABLE messages ALTER COLUMN created_at SET DEFAULT now()")
    yield


version = tomllib.loads(Path(__file__).with_name("pyproject.toml").read_text("utf-8"))[
    "project"
]["version"]
app = FastAPI(title="Guestbook", version=version, lifespan=lifespan)


@app.get("/version")
def get_version():
    return {"version": version}


class Message(BaseModel):
    author: str
    text: str


@app.get("/")
def index():
    return {"message": settings.greeting}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/messages")
def list_messages():
    with connect() as conn:
        rows = conn.execute(
            "SELECT author, text, created_at FROM messages ORDER BY id DESC"
        ).fetchall()
    return [
        {"author": author, "text": text, "created_at": created_at}
        for author, text, created_at in rows
    ]


@app.post("/messages")
def add_message(message: Message):
    with connect() as conn:
        conn.execute(
            "INSERT INTO messages (author, text) VALUES (%s, %s)",
            (message.author, message.text),
        )
    return {"ok": True}
