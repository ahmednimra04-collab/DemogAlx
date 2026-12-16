"""
DemogAlx - Automatic Setup Script
==================================
This script sets up the entire backend and frontend automatically.
Just run: python setup_project.py
"""

import os
import platform
import subprocess
import sys

# ──────────────────────────────────────────────
#  CONFIGURATION
# ──────────────────────────────────────────────
REQUIRED_IMPORTS = [
    "flask",
    "flask_cors",
    "flask_limiter",
    "tensorflow",
    "cv2",
    "numpy",
    "werkzeug",
]
IMPORT_CHECK = "import " + ", ".join(REQUIRED_IMPORTS)

VENV_DIR = ".venv"
BACKEND_DIR = "age_gen_detect"
FRONTEND_DIR = "DemogAlx"
MODEL_FILE = "age_gender_detection_model.h5"
REQUIREMENTS_FILE = os.path.join(BACKEND_DIR, "requirements.txt")
SEED_SCRIPT = os.path.join(BACKEND_DIR, "seed_users.py")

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


def check_model_file():
    """Verify the trained Keras model is present before setup continues."""
    script_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(script_dir, MODEL_FILE)

    if not os.path.exists(model_path):
        print_error(f"Model file not found: {MODEL_FILE}")
        print("      Place the trained model in the project root, then run setup again.")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print_success(f"Found {MODEL_FILE}")


def get_venv_python():
    """Get the path to the Python executable inside the venv"""
    if platform.system() == "Windows":
        return os.path.join(VENV_DIR, "Scripts", "python.exe")
    return os.path.join(VENV_DIR, "bin", "python")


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
    """Install all pinned Python packages into the venv using python -m pip"""
    venv_python = get_venv_python()

    if not os.path.exists(REQUIREMENTS_FILE):
        print_error(f"Requirements file not found: {REQUIREMENTS_FILE}")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print("      Upgrading pip...")
    subprocess.run(
        [venv_python, "-m", "pip", "install", "--upgrade", "pip"],
        capture_output=True,
        text=True,
    )

    check = subprocess.run(
        [venv_python, "-c", IMPORT_CHECK],
        capture_output=True,
        text=True,
    )

    if check.returncode == 0:
        print_success("All Python packages are already installed, skipping.")
        return

    print("      Installing pinned packages (this will take a few minutes)...")
    print("      Please wait, TensorFlow is a large download (~500 MB)...\n")

    result = subprocess.run(
        [venv_python, "-m", "pip", "install", "-r", REQUIREMENTS_FILE],
        text=True,
    )

    if result.returncode != 0:
        print_error("Some Python packages failed to install!")
        print("      Try running this script again.")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    verify = subprocess.run(
        [venv_python, "-c", IMPORT_CHECK],
        capture_output=True,
        text=True,
    )

    if verify.returncode != 0:
        print_error("Packages installed, but required imports still failed:")
        print(f"      {verify.stderr.strip()}")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print_success("All Python packages installed successfully!")


def seed_demo_user():
    """Create or update the demo login using the seed script."""
    print("      Seeding the demo login account...")
    result = subprocess.run(
        [get_venv_python(), SEED_SCRIPT],
        cwd=BACKEND_DIR,
        text=True,
    )

    if result.returncode != 0:
        print_error("Could not seed the demo user!")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    print_success("Demo user ready!")


def install_frontend():
    """Install frontend npm packages (npm ci when package-lock.json exists)"""
    if os.path.exists(os.path.join(FRONTEND_DIR, "node_modules")):
        print_success("Frontend packages already installed, skipping.")
        return

    npm_cmd = "npm.cmd" if platform.system() == "Windows" else "npm"
    check = subprocess.run(
        [npm_cmd, "--version"],
        capture_output=True,
        text=True,
        shell=False,
    )

    if check.returncode != 0:
        print_error("Node.js/npm is NOT installed!")
        print()
        print("  Please install Node.js from: https://nodejs.org/")
        print("  Then run this script again.")
        input("\n  Press Enter to exit...")
        sys.exit(1)

    has_lockfile = os.path.exists(os.path.join(FRONTEND_DIR, "package-lock.json"))
    install_command = [npm_cmd, "ci" if has_lockfile else "install", "--no-audit", "--no-fund"]

    print(f"      npm version: {check.stdout.strip()}")
    print(f"      Installing frontend packages with npm {'ci' if has_lockfile else 'install'}...")

    result = subprocess.run(
        install_command,
        cwd=FRONTEND_DIR,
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
        activate_cmd = r".venv\Scripts\activate"
    else:
        activate_cmd = "source .venv/bin/activate"

    print_header("SETUP COMPLETE!")
    print(
        f"""
  Demo login: admin@demogalx.local / DemogAlx#2026
  (Override before seeding with DEMOGALX_ADMIN_EMAIL / DEMOGALX_ADMIN_PASSWORD.)

  To run the project, open 3 terminals:

  TERMINAL 1 (Backend API):
    {activate_cmd}
    cd age_gen_detect
    python backapi.py

  TERMINAL 2 (Webcam Detection):
    {activate_cmd}
    cd age_gen_detect
    python p1.py

  TERMINAL 3 (Frontend Dashboard):

    cd DemogAlx
    npm run dev

  Then open http://localhost:3030 in your browser.
"""
    )


def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)

    print_header("DEMOGALX - AUTOMATIC SETUP")
    print("\n  This will set up everything you need to run the project.")
    print("  Please wait, this may take a few minutes on first run.\n")

    print_step(1, "Checking Python version...")
    check_python_version()

    print_step(2, "Checking for the trained model...")
    check_model_file()

    print_step(3, "Setting up Python virtual environment...")
    create_venv()

    print_step(4, "Installing pinned Python packages...")
    install_packages()

    print_step(5, "Seeding the demo user...")
    seed_demo_user()

    print_step(6, "Installing frontend packages...")
    install_frontend()

    print_run_instructions()

    input("  Press Enter to close this window...")


if __name__ == "__main__":
    main()
