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


def test_clients_share_ceiling_but_not_individual_quota(monkeypatch, mock):
    monkeypatch.setattr(main, "LIMIT", 1)
    monkeypatch.setattr(main, "GLOBAL_LIMIT", 2)

    def build(host, spoof):
        peer = TestClient(main.app, client=(host, 5000))
        return peer.post("/invent", json={"description": "Build a car"},
                         headers={"X-Forwarded-For": spoof}).json()["source"]

    assert build("192.0.2.1", "a") == "gemini"
    assert build("192.0.2.1", "b") == "fallback"
    assert build("192.0.2.2", "a") == "gemini"
    assert build("192.0.2.3", "c") == "fallback"
    assert mock.await_count == 2


def test_rolling_expiry(monkeypatch):
    monkeypatch.setattr(main, "LIMIT", 1)
    monkeypatch.setattr(main, "GLOBAL_LIMIT", 2)
    assert main.admit("a", 0)
    assert main.admit("b", 30)
    assert not main.admit("a", 59)
    assert main.admit("a", 60)
    assert not main.admit("b", 61)
    assert main.admit("c", 90)


def test_guide_uses_local_geometry():
    level = dict(main.LEVEL, start=-310, gap=75, goal=280, budget=7, allowed=["box"])
    guide = main.design_guide(level)
    rules = json.loads(guide.split("Rules: ")[1])
    assert (rules["gapLeft"], rules["gapRight"], rules["portalX"]) == (235, 385, 590)
    assert rules["budget"] == 7 and rules["allowed"] == ["box"]
    assert "x=160" not in guide and "(260,9)" not in guide
