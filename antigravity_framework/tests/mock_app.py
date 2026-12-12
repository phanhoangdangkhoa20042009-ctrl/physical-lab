import tkinter as tk
from tkinter import messagebox
import threading
import sys

class MockApp:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("Antigravity Validation Target")
        self.root.geometry("400x300")
        
        # Create various controls to test traversal
        self.btn_1 = tk.Button(self.root, text="Action Button A", command=self.on_click_a)
        self.btn_1.pack(pady=10)
        
        self.btn_2 = tk.Button(self.root, text="Open Modal", command=self.open_modal)
        self.btn_2.pack(pady=10)
        
        self.entry = tk.Entry(self.root)
        self.entry.pack(pady=10)
        self.entry.insert(0, "Type here...")
        
        self.lbl_status = tk.Label(self.root, text="Ready")
        self.lbl_status.pack(pady=20)

    def on_click_a(self):
        self.lbl_status.config(text="Button A Clicked")

    def open_modal(self):
        messagebox.showinfo("Modal", "This is a blocking modal.")

    def run(self):
        self.root.mainloop()

if __name__ == "__main__":
    app = MockApp()
    app.run()
