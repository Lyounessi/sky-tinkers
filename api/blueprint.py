import json
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

WEB = Path(__file__).resolve().parents[1] / "web"
LEVEL = json.loads((WEB / "level.json").read_text())
SAMPLES = json.loads((WEB / "samples.json").read_text())


class Strict(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid", allow_inf_nan=False)


class Part(Strict):
    id: str = Field(pattern=r"^[a-zA-Z][a-zA-Z0-9_]{0,19}$")
    kind: Literal["box", "wheel", "balloon"]
    material: Literal["wood", "metal", "fabric"]
    x: float
    y: float
    w: float = Field(ge=8, le=LEVEL["maxSize"])
    h: float = Field(ge=8, le=LEVEL["maxSize"])
    fixed: bool
    power: float = Field(ge=0, le=LEVEL["maxPower"])


class Link(Strict):
    a: str
    b: str
    kind: Literal["motor", "axle", "rope", "spring"]
    length: float = Field(ge=0, le=240)
    power: float = Field(ge=-.3, le=.3)


class Blueprint(Strict):
    name: str = Field(min_length=1, max_length=40, pattern=r"^[A-Za-z0-9][A-Za-z0-9 '!-]{0,39}$")
    seat: str | None
    parts: list[Part] = Field(min_length=1, max_length=LEVEL["maxParts"])
    links: list[Link] = Field(max_length=LEVEL["maxLinks"])

    @model_validator(mode="after")
    def check_geometry(self):
        rules = LEVEL
        parts = {p.id: p for p in self.parts}
        if len(parts) != len(self.parts) or len(parts)+len(self.links) > rules["budget"]:
            raise ValueError("Invalid inventory")
        seat = parts.get(self.seat)
        if self.seat is not None and (not seat or seat.kind != "box" or seat.fixed
                                      or abs(seat.x) > 80 or seat.w < 44):
            raise ValueError("Invalid seat")
        x, y = (seat.x, seat.y-seat.h/2-22) if seat else (0, -22)
        if y < rules["top"]+22 or y > -22:
            raise ValueError("Invalid boarding position")
        for i, p in enumerate(self.parts):
            left, right = p.x-p.w/2, p.x+p.w/2
            top, bottom = p.y-p.h/2, p.y+p.h/2
            if (p.kind not in rules["allowed"] or left < rules["left"] or right > rules["right"]
                    or top < rules["top"] or bottom > rules["bottom"]
                    or (bottom > 0 and left < -rules["gap"]-rules["start"])
                    or p.w*p.h*rules["density"][p.material] > rules["maxMass"]
                    or (p.kind != "box" and (p.fixed or p.h != p.w))
                    or (p.kind != "balloon" and p.power)):
                raise ValueError("Unsafe part")
            if abs(p.x-x) < p.w/2+22 and abs(p.y-y) < p.h/2+22:
                raise ValueError("Blocked seat")
            for q in self.parts[:i]:
                if abs(p.x-q.x)*2 < p.w+q.w and abs(p.y-q.y)*2 < p.h+q.h:
                    raise ValueError("Overlapping parts")
        pairs, axles = set(), set()
        for link in self.links:
            a, b = parts.get(link.a), parts.get(link.b)
            pair = frozenset((link.a, link.b))
            if (not a or not b or a == b or pair in pairs or link.kind not in rules["allowed"]
                    or (a.fixed and b.fixed)):
                raise ValueError("Invalid connection")
            pairs.add(pair)
            if link.kind in ("motor", "axle"):
                if (a.kind != "box" or b.kind != "wheel" or b.id in axles or link.length
                        or abs(a.x-b.x) > a.w/2 or abs(a.y-b.y) > (a.h+b.h)/2+20):
                    raise ValueError("Invalid axle")
                axles.add(b.id)
            elif link.length < 8:
                raise ValueError("Invalid tether")
        return self


class RequestBody(Strict):
    description: str = Field(min_length=1, max_length=400, pattern=r"\S")
    previous: Blueprint | None = None


def sample(description: str):
    text = description.lower()
    key = "balloon" if any(w in text for w in ("balloon", "float", "fly")) else (
        "car" if any(w in text for w in ("car", "vehicle", "wheel", "motor")) else "bridge")
    return Blueprint.model_validate(SAMPLES[key])
