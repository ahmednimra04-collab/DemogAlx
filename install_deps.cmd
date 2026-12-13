@echo off
cd /d C:\Users\AU\Desktop\project
"C:\Users\AU\AppData\Local\Programs\Python\Python311\python.exe" -m pip install --upgrade pip
"C:\Users\AU\AppData\Local\Programs\Python\Python311\python.exe" -m venv .venv311
"C:\Users\AU\Desktop\project\.venv311\Scripts\python.exe" -m pip install --no-cache-dir flask flask-cors opencv-python==4.10.0.84 numpy tensorflow==2.16.2
