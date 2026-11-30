"""
Local tests for BatchRegistry.py — same approach as test_review_batch.py: a fake
`genlayer` module is installed before importing the real contract. BatchRegistry
is pure storage (no web/LLM), so the fake is minimal.

Run:  pip install pytest   then   pytest -v
"""

import importlib.util
import json
import sys
import types
from pathlib import Path

import pytest


class UserError(Exception):
    pass


class _Contract:
    def __new__(cls, *args, **kwargs):
        obj = object.__new__(cls)
        obj.entries = {}  # stands in for the auto-initialised TreeMap
        return obj


MAINT = "0xMAINTAINER"
OTHER = "0xSOMEONEELSE"

gl = types.SimpleNamespace(
    Contract=_Contract,
    public=types.SimpleNamespace(write=lambda f: f, view=lambda f: f),
    vm=types.SimpleNamespace(UserError=UserError),
    message=types.SimpleNamespace(sender_address=MAINT),
)

_fake = types.ModuleType("genlayer")
_fake.gl = gl
_fake.u256 = int
_fake.Address = str
_fake.TreeMap = dict
_fake.allow_storage = lambda c: c
sys.modules["genlayer"] = _fake


def _find_contract() -> Path:
    here = Path(__file__).resolve().parent
    for candidate in (here / "BatchRegistry.py", here.parent / "BatchRegistry.py"):
        if candidate.exists():
            return candidate
    raise FileNotFoundError("BatchRegistry.py not found next to or above this test file")


_spec = importlib.util.spec_from_file_location("batch_registry", _find_contract())
br = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(br)


ADDR_A = "0x" + "a" * 40
ADDR_B = "0x" + "b" * 40


def make_registry():
    gl.message.sender_address = MAINT
    return br.BatchRegistry()


def test_register_and_list():
    r = make_registry()
    r.register(ADDR_A, "owner/repo")
    r.register(ADDR_B, "acme/widgets")
    items = json.loads(r.get_batches())
    assert [i["address"] for i in items] == [ADDR_A, ADDR_B]
    assert items[0]["repo"] == "owner/repo"
    assert items[0]["registrar"] == MAINT
    assert json.loads(r.get_count())["count"] == 2


def test_anyone_can_register():
    r = make_registry()
    gl.message.sender_address = OTHER
    r.register(ADDR_A, "someone/else")
    assert json.loads(r.get_batches())[0]["registrar"] == OTHER


def test_rejects_duplicate_case_insensitive():
    r = make_registry()
    r.register(ADDR_A, "owner/repo")
    with pytest.raises(UserError):
        r.register(ADDR_A.upper().replace("0X", "0x"), "owner/repo")
    assert json.loads(r.get_count())["count"] == 1


@pytest.mark.parametrize(
    "bad",
    ["0x123", "not-an-address", "0x" + "z" * 40, "a" * 42, "0x" + "a" * 41],
)
def test_rejects_bad_address(bad):
    r = make_registry()
    with pytest.raises(UserError):
        r.register(bad, "owner/repo")


@pytest.mark.parametrize("bad", ["no-slash", "a/b/c", "/lead", "trail/", "has space/repo"])
def test_rejects_bad_repo(bad):
    r = make_registry()
    with pytest.raises(UserError):
        r.register(ADDR_A, bad)


def test_empty_registry():
    r = make_registry()
    assert json.loads(r.get_batches()) == []
    assert json.loads(r.get_count())["count"] == 0
