# WSL Command Execution

When executing shell commands in this workspace, always prefix them with `wsl` since the development environment runs in Windows Subsystem for Linux.

## Command Examples

- `wsl python -m pytest`
- `wsl python -m py_compile file.py`
- `wsl npm test -- --run`
- `wsl npm install`
- `wsl pip install -r requirements.txt`
- `wsl uvicorn main:app`

## Important Notes

- All Python, Node.js, and Linux commands must be prefixed with `wsl`
- This ensures commands execute in the Linux environment rather than Windows PowerShell/CMD
- File paths in commands should use Linux-style paths (forward slashes)
