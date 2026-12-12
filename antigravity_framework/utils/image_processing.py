import cv2
import numpy as np
import os
import logging


# Set up logging for this module
logger = logging.getLogger(__name__)

def verify_file_integrity(file_path):
    if not os.path.exists(file_path):
        logger.error(f"File not found: {file_path}")
        return False
    if os.path.getsize(file_path) == 0:
        logger.error(f"File is empty: {file_path}")
        return False
    return True

def is_image_black(image_path, threshold=5):
    """
    Checks if an image is solid black or near black.
    Returns True if black, False otherwise.
    """
    try:
        img = cv2.imread(image_path)
        if img is None:
            logger.error(f"Failed to load image: {image_path}")
            return True # Treat unreadable as black/fail
            
        # Check mean color intensity
        mean_intensity = np.mean(img)
        if mean_intensity < threshold:
            logger.warning(f"Image is too dark (mean intensity: {mean_intensity})")
            return True
        return False
    except Exception as e:
        logger.error(f"Error checking black image: {e}")
        return True

def detect_blur(image_path, threshold=100.0):
    """
    Detects if an image is blurry using the Variance of Laplacian method.
    """
    try:
        img = cv2.imread(image_path)
        if img is None:
            return (True, 0.0)
            
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        variance = cv2.Laplacian(gray, cv2.CV_64F).var()
        
        is_blurry = variance < threshold
        if is_blurry:
            logger.warning(f"Image detected as blurry (Variance: {variance})")
            
        return (is_blurry, variance)
    except Exception as e:
        logger.error(f"Error checking blur: {e}")
        return (True, 0.0)

def generate_visual_diff(reference_path, actual_path, output_path):
    """
    Compares two images and generates a diff image with highlighted changes.
    Returns: (score, diff_image_path) or None on failure.
    """
    try:
        # 1. Load Images
        ref = cv2.imread(reference_path)
        actual = cv2.imread(actual_path)
        
        if ref is None or actual is None:
            logger.error("Could not load reference or actual image for diff.")
            return None

        # 2. Resize if necessary (Basic handling)
        if ref.shape != actual.shape:
             logger.warning("Dimensions differ. Resizing Actual to match Reference.")
             actual = cv2.resize(actual, (ref.shape[1], ref.shape[0]))

        # 3. Compute Absolute Difference
        # Convert to gray for structural diff
        gray_ref = cv2.cvtColor(ref, cv2.COLOR_BGR2GRAY)
        gray_actual = cv2.cvtColor(actual, cv2.COLOR_BGR2GRAY)
        
        # Calculate SSIM (Structural Similarity) - Simple replacement: Absolute Diff
        # (Full SSIM requires scikit-image, using fast absdiff here)
        diff = cv2.absdiff(gray_ref, gray_actual)
        
        # 4. Threshold and Find Contours
        _, thresh = cv2.threshold(diff, 30, 255, cv2.THRESH_BINARY)
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # 5. Draw Rectangles on 'Actual' image copy
        vis_diff = actual.copy()
        for c in contours:
            (x, y, w, h) = cv2.boundingRect(c)
            # Filter small noise
            if w > 5 and h > 5:
                cv2.rectangle(vis_diff, (x, y), (x + w, y + h), (0, 0, 255), 2)

        # 6. Save Result
        cv2.imwrite(output_path, vis_diff)
        
        # Score: Ratio of changed pixels
        non_zero = cv2.countNonZero(thresh)
        total_pixels = actual.shape[0] * actual.shape[1]
        score = non_zero / total_pixels
        
        return score, output_path

    except Exception as e:
        logger.error(f"Visual Diff Failed: {e}")
        return None
