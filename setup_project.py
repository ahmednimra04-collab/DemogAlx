"""
DemogAlx - Automatic Setup Script
==================================
This script sets up the entire backend automatically.
Just run: python setup_project.py
"""

import subprocess
import sys
import os
import platform

# ──────────────────────────────────────────────
#  CONFIGURATION
# ──────────────────────────────────────────────
REQUIRED_PACKAGES = [
    "flask",
    "flask-cors",
    "tensorflow",
    "opencv-python==4.10.0.84",
    "numpy",
]

VENV_DIR = ".venv311"
BACKEND_DIR = "age_gen_detect"

# ──────────────────────────────────────────────


def print_header(text):
    print("\n" + "=" * 55)
    print(f"  {text}")
    print("=" * 55)


def print_step(step_num, text):
    print(f"\n  [{step_num}] {text}")


def print_success(text):
    print(f"  ✓ {text}")


def print_error(text):
    print(f"\n  ✗ ERROR: {text}")


def check_python_version():
    """Make sure Python version is compatible with TensorFlow (3.9 - 3.12)"""
    major = sys.version_info.major
    minor = sys.version_info.minor

    print(f"      Python version: {major}.{minor}.{sys.version_info.micro}")

    if major != 3 or minor < 9 or minor > 12:
        print_error(f"Python {major}.{minor} is NOT compatible with TensorFlow!")
        print()
        print("  TensorFlow requires Python 3.9, 3.10, 3.11, or 3.12")
        print()
        print("  Please install Python 3.11 from:")
        print("  https://www.python.org/downloads/release/python-3119/")
        print()
        print("  IMPORTANT: During installation, check the box that says")
        print('  "Add Python to PATH"')
        print()
        input("  Press Enter to exit...")
        sys.exit(1)

    print_success(f"Python {major}.{minor} is compatible!")


def get_venv_python():
    """Get the path to the Python executable inside the venv"""
    if platform.system() == "Windows":
        return os.path.join(VENV_DIR, "Scripts", "python.exe")
    else:
        return os.path.join(VENV_DIR, "bin", "python")


def get_venv_pip():
    """Get the path to pip inside the venv"""
    if platform.system() == "Windows":
        return os.path.join(VENV_DIR, "Scripts", "pip.exe")
    else:
        return os.path.join(VENV_DIR, "bin", "pip")


def create_venv():
    """Create a virtual environment in the project root"""
    venv_path = VENV_DIR

    if os.path.exists(venv_path):
        print_success("Virtual environment already exists, skipping creation.")
        return

    print("      Creating virtual environment...")
    result = subprocess.run(
        [sys.executable, "-m", "venv", venv_path],
        capture_output=True,
        text=True,
    )

    if result.returncode != 0:
        print_error("Failed to create virtual environment!")
        print(f"      {result.stderr}")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print_success("Virtual environment created!")


def install_packages():
    """Install all required packages into the venv"""
    venv_pip = get_venv_pip()

    # First upgrade pip itself
    print("      Upgrading pip...")
    subprocess.run(
        [venv_pip, "install", "--upgrade", "pip"],
        capture_output=True,
        text=True,
    )

    # Check if packages are already installed
    venv_python = get_venv_python()
    check = subprocess.run(
        [venv_python, "-c", "import flask; import tensorflow; import cv2"],
        capture_output=True,
        text=True,
    )

    if check.returncode == 0:
        print_success("All packages are already installed, skipping.")
        return

    # Install packages
    print("      Installing packages (this will take a few minutes)...")
    print("      Please wait, TensorFlow is a large download (~500 MB)...\n")

    result = subprocess.run(
        [venv_pip, "install"] + REQUIRED_PACKAGES,
        text=True,
    )

    if result.returncode != 0:
        print_error("Some packages failed to install!")
        print("      Try running this script again.")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print_success("All packages installed successfully!")


def install_frontend():
    """Install frontend npm packages"""
    frontend_dir = "DemogAlx"

    # Check if node_modules exists
    if os.path.exists(os.path.join(frontend_dir, "node_modules")):
        print_success("Frontend packages already installed, skipping.")
        return

    # Check if npm is available
    npm_cmd = "npm.cmd" if platform.system() == "Windows" else "npm"
    check = subprocess.run(
        [npm_cmd, "--version"],
        capture_output=True,
        text=True,
    )

    if check.returncode != 0:
        print_error("Node.js/npm is NOT installed!")
        print()
        print("  Please install Node.js from: https://nodejs.org/")
        print("  Then run this script again.")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print(f"      npm version: {check.stdout.strip()}")
    print("      Installing frontend packages...")

    result = subprocess.run(
        [npm_cmd, "install"],
        cwd=frontend_dir,
        text=True,
    )

    if result.returncode != 0:
        print_error("Frontend package installation failed!")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print_success("Frontend packages installed!")


def print_run_instructions():
    """Print how to run the project after setup"""
    is_windows = platform.system() == "Windows"

    if is_windows:
        activate_cmd = r".venv311\Scripts\activate"
    else:
        activate_cmd = "source .venv311/bin/activate"

    print_header("SETUP COMPLETE!")
    print("""
  To run the project, open 3 Command Prompt windows:

  TERMINAL 1 (Backend API):
""")
    print(f"    {activate_cmd}")
    print("""    cd age_gen_detect
    python backapi.py

  TERMINAL 2 (Webcam Detection):
""")
    print(f"    {activate_cmd}")
    print("""    cd age_gen_detect
    python p1.py

  TERMINAL 3 (Frontend Dashboard):

    cd DemogAlx
    npm run dev

  Then open http://localhost:3030 in your browser.
""")


def main():
    # Make sure we're in the project root directory
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)

    print_header("DEMOGALX - AUTOMATIC SETUP")
    print("\n  This will set up everything you need to run the project.")
    print("  Please wait, this may take a few minutes on first run.\n")

    # Step 1: Check Python version
    print_step(1, "Checking Python version...")
    check_python_version()

    # Step 2: Create virtual environment
    print_step(2, "Setting up Python virtual environment...")
    create_venv()

    # Step 3: Install Python packages
    print_step(3, "Installing Python packages...")
    install_packages()

    # Step 4: Install frontend packages
    print_step(4, "Installing frontend packages...")
    install_frontend()

    # Step 5: Show run instructions
    print_run_instructions()

    input("  Press Enter to close this window...")


if __name__ == "__main__":
    main()
