#!/usr/bin/env python3
"""
scripts/generate_repo_tree.py

Generates an ASCII tree of authorized files and directories for repository governance.
Excludes transient, build, cache, and editor artifacts.
Outputs cleanly to /TREE.txt at the repository root.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

EXCLUDED_NAMES = {
    ".git",
    "node_modules",
    "dist",
    "build",
    "out",
    ".remotion",
    ".cache",
    ".wrangler",
    "coverage",
    ".vscode",
    ".idea",
    ".DS_Store",
    "__pycache__",
}


def build_tree(dir_path: Path, prefix: str = "") -> list[str]:
    lines = []
    # Sort entries: directories first, then alphabetical
    entries = [p for p in dir_path.iterdir() if p.name not in EXCLUDED_NAMES]
    entries.sort(key=lambda p: (not p.is_dir(), p.name.lower()))

    total = len(entries)
    for idx, path in enumerate(entries):
        is_last = (idx == total - 1)
        connector = "└── " if is_last else "├── "
        lines.append(f"{prefix}{connector}{path.name}")

        if path.is_dir():
            extension = "    " if is_last else "│   "
            lines.extend(build_tree(path, prefix + extension))

    return lines


def main():
    tree_lines = [f"{ROOT.name}/"]
    tree_lines.extend(build_tree(ROOT))
    tree_output = "\n".join(tree_lines) + "\n"

    target_file = ROOT / "TREE.txt"
    target_file.write_text(tree_output, encoding="utf-8")
    print(f"✅ Generated {target_file.relative_to(ROOT)} ({len(tree_lines)} entries)")


if __name__ == "__main__":
    main()
