"""Local half of a Library turn. Only stage runs actions, always in a new directory.
Prepare the one conditional replacement. After success, compare its verified
delivery and stamp the already staged file for continued play.
"""
import json
import os
from pathlib import Path
import sys
import subprocess


def require(condition):
    if not condition:
        raise ValueError("Campaign identity, version, or content mismatch")


def main(mode, source, directory, verified=None):
    require(source.is_absolute() and not source.is_symlink() and source.is_file())
    require(directory.is_absolute() and not directory.is_symlink())
    data = json.load(sys.stdin)
    if mode == "stage":
        require(verified is None and set(data) == {"metadata", "request"})
        data, request = data["metadata"], data["request"]
    key = "user.library-file-id"
    version = "user.library-file-version"
    identity = os.getxattr(source, key).decode()
    base = int(os.getxattr(source, version))
    require(identity and base >= 0 and data["library_file_id"] == identity)
    if mode in ("stage", "prepare"):
        require(data["name"] == source.name and int(data["version_id"]) == base
                and data["size_bytes"] == source.stat().st_size)
    if mode == "stage":
        # Never retry a staged request. The engine reserves the directory
        # exclusively and leaves the exact request and full result there.
        require(not directory.exists() and isinstance(request, dict))
        campaign = request.get("batch", request)["campaignId"]
        require(isinstance(campaign, str) and campaign)
        cli = Path(__file__).resolve().with_name("gm-turn.mjs")
        run = subprocess.run(["node", str(cli), str(source), campaign, "turn", str(directory)],
                             input=json.dumps(request).encode(), stdout=subprocess.PIPE, check=True)
        first, sep, preview = run.stdout.partition(b"\n")
        report = json.loads(first)
        require(sep and report["status"])
        if report["status"] != "committed":
            print(json.dumps(dict(report=report, replacement=None)))
            return
        require(os.getxattr(source, key).decode() == identity
                and int(os.getxattr(source, version)) == base
                and source.stat().st_size == data["size_bytes"])
    require(directory.is_dir())
    candidate = directory / source.name
    require(source.suffix == ".json" and candidate.is_file() and not candidate.is_symlink()
            and not candidate.samefile(source))
    require(key not in os.listxattr(candidate) and version not in os.listxattr(candidate))
    if mode in ("prepare", "stage"):
        result = json.loads((directory / "result.json").read_bytes())
        request = json.loads((directory / "request.json").read_bytes())
        require(result["status"] == "committed" and result["revision"] > request["expectedRevision"])
        prior = json.loads(source.read_bytes())
        require(prior["campaignId"] == request["campaignId"]
                and prior["revision"] == request["expectedRevision"])
        del prior
        after = json.loads(candidate.read_bytes())
        require(after["campaignId"] == request["campaignId"] and after["revision"] == result["revision"])
        out = dict(file=str(candidate), library_file_id=identity, expected_current_version=base,
                   version_reason="Campaign turn through revision " + str(result["revision"]))
    else:
        # Input is the successful replacement receipt. Readback must be a
        # separate verified delivery, never the staging file itself.
        require(mode == "confirm" and verified and verified.is_absolute() and verified.is_file()
                and not verified.is_symlink() and not candidate.samefile(verified))
        require(data["status"] == "succeeded" and data["file_name"] == source.name
                and data["file_size_bytes"] == candidate.stat().st_size)
        new = data["current_version_number"]
        require(new > base and os.getxattr(verified, key).decode() == identity
                and int(os.getxattr(verified, version)) == new)
        require(candidate.read_bytes() == verified.read_bytes())
        attrs = {x["name"]: x["value"] for x in data["xattrs"]}
        require(set(attrs) <= {key, version} and attrs.get(key, identity) == identity
                and attrs[version] == str(new))
        attrs[key] = identity
        for name, value in attrs.items():
            os.setxattr(candidate, name, value.encode(), os.XATTR_CREATE)
            require(os.getxattr(candidate, name) == value.encode())
        out = dict(file=str(candidate), library_file_id=identity, current_version_number=new)
    if mode == "stage":
        require(report["revision"] == result["revision"])
        print(json.dumps(dict(report=report, replacement=out), ensure_ascii=False, separators=(",", ":")), flush=True)
        sys.stdout.buffer.write(preview)
    else:
        print(json.dumps(out))


if __name__ == "__main__":
    main(sys.argv[1], *map(Path, sys.argv[2:]))
