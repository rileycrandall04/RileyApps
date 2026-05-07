"""Print a bcrypt hash for a panic PIN.

Usage:
    python -m backend.scripts.hash_pin 1234
"""

import sys
from passlib.hash import bcrypt


def main() -> int:
    if len(sys.argv) != 2:
        print("usage: python -m backend.scripts.hash_pin <pin>", file=sys.stderr)
        return 2
    print(bcrypt.hash(sys.argv[1]))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
