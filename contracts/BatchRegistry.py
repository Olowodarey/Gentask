# v0.1.0
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

from genlayer import *
from dataclasses import dataclass
import json

UserError = gl.vm.UserError

# Gentask: BatchRegistry
#
# A shared, on-chain index of deployed ReviewBatch contracts. One deployed
# instance serves the whole platform. Anyone who deploys a ReviewBatch can
# register its address here, so every batch becomes publicly discoverable
# on-chain instead of only in the deployer's browser (localStorage).
#
# Pure storage — no web/LLM/nondeterminism — so it is cheap and deterministic.


@allow_storage
@dataclass
class BatchEntry:
    address: str  # the deployed ReviewBatch contract address
    repo: str  # "owner/name" the batch reviews
    registrar: str  # who registered it (sender address)


def _is_address(value: str) -> bool:
    if len(value) != 42 or not value.startswith("0x"):
        return False
    return all(c in "0123456789abcdefABCDEF" for c in value[2:])


class BatchRegistry(gl.Contract):
    count: u256
    entries: TreeMap[u256, BatchEntry]

    def __init__(self):
        self.count = u256(0)

    @gl.public.write
    def register(self, batch_address: str, repo: str) -> None:
        """Register a deployed ReviewBatch so it shows up in discovery."""
        addr = batch_address.strip()
        if not _is_address(addr):
            raise UserError("batch_address must be a 0x-prefixed 40-hex address")
        repo = repo.strip()
        if repo.count("/") != 1 or " " in repo or repo.startswith("/") or repo.endswith("/"):
            raise UserError('repo must look like "owner/name"')

        count = int(self.count)
        for i in range(count):
            if self.entries[u256(i)].address.lower() == addr.lower():
                raise UserError("Batch already registered")

        self.entries[self.count] = BatchEntry(
            address=addr,
            repo=repo,
            registrar=str(gl.message.sender_address),
        )
        self.count = u256(count + 1)

    # ---------- views (return JSON strings) ----------

    @gl.public.view
    def get_batches(self) -> str:
        """All registered batches, newest last."""
        items = []
        for i in range(int(self.count)):
            e = self.entries[u256(i)]
            items.append({"address": e.address, "repo": e.repo, "registrar": e.registrar})
        return json.dumps(items)

    @gl.public.view
    def get_count(self) -> str:
        return json.dumps({"count": int(self.count)})
