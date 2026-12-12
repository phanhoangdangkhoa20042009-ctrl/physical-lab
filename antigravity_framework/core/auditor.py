import json
import logging
import os
try:
    import pytesseract
    from PIL import Image
except ImportError:
    pass # Handle gracefully if deps missing in some envs

from antigravity_framework.utils import image_processing
from antigravity_framework.utils.config_loader import ConfigLoader

class VisualAuditor:
    def __init__(self, config_dir=None):
        self.logger = logging.getLogger(__name__)
        self.config = ConfigLoader(config_dir)
        
        # Configure Tesseract path if needed (Windows default)
        # pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

    def audit_capture(self, image_path, screen_name=None, reference_image_path=None):
        """
        Performs a full forensic audit on a captured image.
        :param image_path: Path to the captured image file.
        :param screen_name: Key to look up expected text (e.g., 'HomePage').
        :param reference_image_path: Path to Golden Master for visual diff.
        """
        report = {
            "file": image_path,
            "status": "PASS",
            "issues": []
        }

        # 1. Functional Integrity
        if not image_processing.verify_file_integrity(image_path):
             report["status"] = "CRITICAL FAIL"
             report["issues"].append("File corrupted or empty")
             return report
             
        if image_processing.is_image_black(image_path):
             report["status"] = "FAIL"
             report["issues"].append("Black Screen Detected")

        # 2. Blur Check
        is_blurry, var = image_processing.detect_blur(image_path)
        if is_blurry:
            report["status"] = "WARNING"
            report["issues"].append(f"Image Blurry (Variance: {var:.2f})")

        # 3. OCR Validation
        if screen_name:
            ocr_issues = self._validate_text_content(image_path, screen_name)
            if ocr_issues:
                report["status"] = "FAIL" if report["status"] != "CRITICAL FAIL" else report["status"]
                report["issues"].extend(ocr_issues)

        # 4. Visual Regression (Diff)
        if reference_image_path and os.path.exists(reference_image_path):
            diff_score, diff_path = self._perform_visual_regression(image_path, reference_image_path)
            if diff_score > 0.01: # >1% difference
                 report["status"] = "FAIL"
                 report["issues"].append(f"Visual Regression Detected ({diff_score:.2%} change). See {diff_path}")

        return report

    def _validate_text_content(self, image_path, screen_name):
        """
        Extracts text via OCR and checks against Golden Dict.
        """
        issues = []
        expected_phrases = self.config.get_expected_text(screen_name)
        
        if not expected_phrases:
            self.logger.info(f"No expected text defined for {screen_name}")
            return issues

        try:
            # Run OCR
            text_content = pytesseract.image_to_string(Image.open(image_path))
            
            # Simple containment check
            # Real implementation might use Levenshtein distance for fuzzy matching
            for phrase in expected_phrases:
                if phrase not in text_content:
                    issues.append(f"Missing Text: '{phrase}'")
                    
        except Exception as e:
            self.logger.error(f"OCR Failed: {e}")
            issues.append(f"OCR Processing Error: {str(e)}")
            
        return issues

    def _perform_visual_regression(self, actual_path, ref_path):
        """
        Wraps the image processing diff logic.
        """
        base, ext = os.path.splitext(actual_path)
        output_path = f"{base}_diff{ext}"
        
        result = image_processing.generate_visual_diff(ref_path, actual_path, output_path)
        if result:
            return result # (score, path)
        return (0.0, None)
