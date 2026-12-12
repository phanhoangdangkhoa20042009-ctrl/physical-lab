import time
import random
import math
import numpy as np
try:
    import pyautogui
    PYAUTOGUI_AVAILABLE = True
except ImportError:
    PYAUTOGUI_AVAILABLE = False
    print("Warning: PyAutoGUI not found. Human simulation disabled.")

class HumanActor:
    def __init__(self):
        # Fail-safe: moving mouse to upper-left corner throws exception
        if PYAUTOGUI_AVAILABLE:
            pyautogui.FAILSAFE = True 
            pyautogui.MINIMUM_DURATION = 0.1
            pyautogui.MINIMUM_SLEEP = 0.1
            pyautogui.PAUSE = 0.1

    def smooth_move(self, start_x, start_y, end_x, end_y, duration=0.5):
        """
        Simulates natural hand movement using Bezier curves.
        Calculates intermediate points to avoid robotic lines.
        """
        # Control Points randomization
        # Random offset for control points to create arc
        ctrl1_x = start_x + random.randint(-200, 200)
        ctrl1_y = start_y + random.randint(-200, 200)
        ctrl2_x = end_x + random.randint(-200, 200)
        ctrl2_y = end_y + random.randint(-200, 200)

        points = [(start_x, start_y), (ctrl1_x, ctrl1_y), (ctrl2_x, ctrl2_y), (end_x, end_y)]
        
        # Helper for Bezier calculation
        path = self._calculate_bezier_path(points, num_steps=int(duration * 60))

        # Execution Loop
        if PYAUTOGUI_AVAILABLE:
            for x, y in path:
                pyautogui.moveTo(x, y, _pause=False)
                # Micro-sleeps for jitter
                time.sleep(duration / len(path))

    def _calculate_bezier_path(self, points, num_steps=100):
        n = len(points) - 1
        curve_points = []
        for t in np.linspace(0, 1, num_steps):
            x = 0
            y = 0
            for i, (px, py) in enumerate(points):
                binom = math.factorial(n) / (math.factorial(i) * math.factorial(n - i))
                bernstein = binom * (t ** i) * ((1 - t) ** (n - i))
                x += px * bernstein
                y += py * bernstein
            curve_points.append((int(x), int(y)))
        return curve_points

    def perform_click(self, x, y):
        # Move first
        current_x, current_y = pyautogui.position()
        self.smooth_move(current_x, current_y, x, y)
        time.sleep(random.uniform(0.1, 0.3)) # Hover before click
        if PYAUTOGUI_AVAILABLE:
            pyautogui.click()

    def type_fat_finger(self, text, error_rate=0.05):
        """
        Types text with a probability of hitting adjacent keys.
        """
        qwerty_map = {
            'a': 'qwsz', 'b': 'vghn', 'c': 'xdfv',
            'd': 'serf', 'e': 'wsdr', 'f': 'drtg',
            # ... incomplete map for demo
        }
        
        for char in text:
            if random.random() < error_rate and char.lower() in qwerty_map:
                wrong_key = random.choice(qwerty_map[char.lower()])
                if PYAUTOGUI_AVAILABLE:
                     pyautogui.press(wrong_key)
                time.sleep(random.uniform(0.05, 0.1))
                if PYAUTOGUI_AVAILABLE:
                     pyautogui.press('backspace') # Self-correction
                time.sleep(random.uniform(0.05, 0.1))
            
            if PYAUTOGUI_AVAILABLE:
                 pyautogui.write(char)
            time.sleep(random.uniform(0.05, 0.2)) 
