import json
from unittest.mock import AsyncMock

import pytest
from fastapi.testclient import TestClient

import main
from blueprint import SAMPLES

client = TestClient(main.app)


@pytest.fixture(autouse=True)
def mock(monkeypatch):
    main.recent.clear()
    monkeypatch.setenv("GEMINI_MODEL", "test")
    monkeypatch.setenv("GEMINI_API_KEY", "mock")
    generate = AsyncMock(return_value=json.dumps(SAMPLES["car"]))
    monkeypatch.setattr(main, "generate", generate)
    return generate


def invent():
    return client.post("/invent", json={"description": "Build a car"}).json()


def test_valid():
    assert client.get("/health").json() == {"status": "ok"}
    assert invent() == {"source": "gemini", "blueprint": SAMPLES["car"]}


@pytest.mark.parametrize("raw", ["{", "x"*17000, "null", '{"code":"alert()"}'])
def test_invalid(raw, mock):
    mock.return_value = raw
    assert invent()["source"] == "fallback"


@pytest.mark.parametrize("field,change", [
    ("links", {"b": "missing"}), ("links", {"power": 100}),
    ("parts", {"w": 999}), ("parts", {"power": float("inf")}),
    ("parts", {"x": 500}), ("parts", {"y": -20}), ("parts", {"id": "p1"}),
    ("parts", {"kind": "portal"}), ("parts", {"y": -4})])
def test_unsafe(mock, field, change):
    bp = json.loads(mock.return_value)
    bp[field][0].update(change)
    mock.return_value = json.dumps(bp)
    assert invent()["source"] == "fallback"


def test_budget(mock):
    bp = json.loads(mock.return_value)
    bp["parts"] *= 10
    mock.return_value = json.dumps(bp)
    assert invent()["source"] == "fallback"


def test_missing(monkeypatch, mock):
    monkeypatch.delenv("GEMINI_API_KEY")
    for prompt in ("balloon", "bridge", "car"):
        result = client.post("/invent", json={"description": prompt}).json()
        assert result["source"] == "fallback"
        assert result["blueprint"] == SAMPLES[prompt]
    mock.assert_not_called()


def test_timeout(mock):
    mock.side_effect = TimeoutError()
    assert invent()["source"] == "fallback"
    assert mock.await_count == 2


def test_rate(monkeypatch, mock):
    monkeypatch.setattr(main, "LIMIT", 1)
    assert invent()["source"] == "gemini"
    assert invent()["source"] == "fallback"
    assert mock.await_count == 1


def test_bad_request(mock):
    for text in (" ", "x"*401):
        assert client.post("/invent", json={"description": text}).status_code == 422
    assert client.post("/invent", content=b"x"*17000).status_code == 413
    mock.assert_not_called()
