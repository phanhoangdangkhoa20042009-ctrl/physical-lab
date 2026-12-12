import os
import cv2
import numpy as np
import base64

def generate_heatmap_overlay(coords_list, background_image_path, output_path):
    """
    Overlays 'Click Points' onto a screenshot of the main UI.
    :param coords_list: List of (x, y) tuples.
    :param background_image_path: Path to the base screenshot.
    :param output_path: Where to save the result.
    """
    try:
        img = cv2.imread(background_image_path)
        if img is None:
            # Create a blank black canvas if no image provided
            img = np.zeros((1080, 1920, 3), dtype="uint8")

        overlay = img.copy()
        
        # Draw semi-transparent red circles
        # CV2 uses BGR, so Red is (0, 0, 255)
        for (x, y) in coords_list:
            cv2.circle(overlay, (x, y), 15, (0, 0, 255), -1) # -1 filled

        # Apply overlay with transparency (alpha blending)
        alpha = 0.6
        cv2.addWeighted(overlay, alpha, img, 1 - alpha, 0, img)
        
        cv2.imwrite(output_path, img)
        return True
    except Exception as e:
        print(f"Error generating heatmap: {e}")
        return False

class HTMLReporter:
    def __init__(self, output_dir="reports"):
        self.output_dir = output_dir
        if not os.path.exists(output_dir):
            os.makedirs(output_dir)
            
        self.bugs = []
        self.performance_data = [] # List of {'time': t, 'ram': usage}
        self.screenshots = [] # List of {'path': p, 'desc': d}

    def add_bug(self, title, description, screenshot_path=None):
        self.bugs.append({
            "title": title,
            "description": description,
            "screenshot": screenshot_path
        })

    def record_performance(self, timestamp, ram_usage_mb):
        self.performance_data.append({"time": timestamp, "ram": ram_usage_mb})

    def generate_report(self, report_name="antigravity_report.html"):
        out_path = os.path.join(self.output_dir, report_name)
        
        html = f"""
        <html>
        <head>
            <title>Antigravity Test Report</title>
            <style>
                body {{ font-family: 'Segoe UI', sans-serif; background: #222; color: #eee; margin: 0; padding: 20px; }}
                h1, h2 {{ color: #00ccff; }}
                .card {{ background: #333; padding: 15px; margin-bottom: 15px; border-radius: 5px; }}
                .bug {{ border-left: 5px solid #ff4444; }}
                .perf {{ border-left: 5px solid #00cc66; }}
                img {{ max-width: 100%; border: 1px solid #555; margin-top: 10px; }}
                table {{ width: 100%; border-collapse: collapse; }}
                th, td {{ padding: 8px; text-align: left; border-bottom: 1px solid #444; }}
            </style>
        </head>
        <body>
            <h1>Antigravity Framework Report</h1>
            
            <div class="card perf">
                <h2>Performance Metrics</h2>
                <p>RAM Usage (Stub Graph)</p>
                <!-- In a real app, use Chart.js here with self.performance_data -->
                <table>
                    <tr><th>Time</th><th>RAM (MB)</th></tr>
                    {''.join([f"<tr><td>{d['time']}</td><td>{d['ram']}</td></tr>" for d in self.performance_data[:10]])}
                </table>
            </div>

            <div class="card bug">
                <h2>Bugs Discovered ({len(self.bugs)})</h2>
                {self._render_bugs()}
            </div>
            
            <div class="card">
                <h2>Visual Coverage</h2>
                <p>Heatmap Image:</p>
                <img src="heatmap.png" alt="Coverage Heatmap" />
            </div>
        </body>
        </html>
        """
        
        with open(out_path, 'w') as f:
            f.write(html)
        print(f"Report Generated: {out_path}")

    def _render_bugs(self):
        html = ""
        for bug in self.bugs:
            img_tag = ""
            if bug['screenshot']:
                # For simplicity, assuming relative path or embedding
                img_tag = f'<br/><img src="{bug["screenshot"]}" width="400" />'
                
            html += f"""
            <div class="bug-item" style="margin-bottom: 20px;">
                <h3>{bug['title']}</h3>
                <p>{bug['description']}</p>
                {img_tag}
            </div>
            <hr style="border-color: #444;" />
            """
        return html
