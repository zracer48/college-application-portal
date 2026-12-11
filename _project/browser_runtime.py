"""Portable Chromium configuration for acceptance runs."""
import os, shutil
from pathlib import Path
def chromium_executable():
    path = os.environ.get('CHROMIUM_EXECUTABLE') or shutil.which('chromium') or shutil.which('chromium-browser')
    if not path or not Path(path).exists():
        raise RuntimeError('Install Chromium or set CHROMIUM_EXECUTABLE to its executable path.')
    return path
