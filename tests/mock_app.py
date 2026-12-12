import tkinter as tk
from tkinter import messagebox, filedialog
import time
import random

class MockApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Physical Lab - Antigravity Test Target")
        self.root.geometry("800x600")

        # 1. Header (Kiểm tra OCR)
        self.label = tk.Label(root, text="Welcome to Physical Lab", font=("Arial", 24))
        self.label.pack(pady=20)

        # 2. Main Buttons Area
        self.btn_frame = tk.Frame(root)
        self.btn_frame.pack(pady=20)

        # Nút Chụp (Chức năng chính)
        self.btn_capture = tk.Button(self.btn_frame, text="Capture Screen", command=self.capture_action, bg="blue", fg="white", font=("Arial", 12))
        self.btn_capture.pack(side=tk.LEFT, padx=10)

        # Nút Cài đặt (Mở cửa sổ con - Test đệ quy)
        self.btn_settings = tk.Button(self.btn_frame, text="Settings", command=self.open_settings, font=("Arial", 12))
        self.btn_settings.pack(side=tk.LEFT, padx=10)

        # 3. Trap Area (Khu vực bẫy lỗi)
        self.trap_frame = tk.LabelFrame(root, text="Chaos Testing Zone", padx=10, pady=10)
        self.trap_frame.pack(pady=20, fill="both", expand="yes")

        # Bẫy 1: Nút gây Memory Leak (Test extension phần cứng)
        self.leak_list = []
        self.btn_leak = tk.Button(self.trap_frame, text="Simulate Memory Spike", command=self.memory_leak, bg="red")
        self.btn_leak.pack(pady=5)

        # Bẫy 2: Nút có Font chữ sai (Test Forensic Lab)
        # Font này cố tình để Comic Sans để OCR phát hiện sai lệch so với Arial chuẩn
        self.btn_font_error = tk.Button(self.trap_frame, text="Wrong Font Here", font=("Comic Sans MS", 10))
        self.btn_font_error.pack(pady=5)

    def capture_action(self):
        print("Action: Screen Captured")
        # Giả lập độ trễ xử lý
        time.sleep(1)
        messagebox.showinfo("Success", "Screenshot saved to disk.")

    def open_settings(self):
        # Mở cửa sổ Modal (Cửa sổ con)
        top = tk.Toplevel(self.root)
        top.title("Settings")
        top.geometry("300x200")
        tk.Label(top, text="Language: English").pack(pady=10)
        tk.Button(top, text="Close", command=top.destroy).pack(pady=10)

    def memory_leak(self):
        print("Warning: Consuming RAM...")
        # Tạo mảng rác khổng lồ để test psutil monitor
        self.leak_list.append("x" * 1024 * 1024 * 50) # Ăn 50MB mỗi lần bấm

if __name__ == "__main__":
    root = tk.Tk()
    app = MockApp(root)
    root.mainloop()
