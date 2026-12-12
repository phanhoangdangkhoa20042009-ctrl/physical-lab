import json
import os
import logging

class ConfigLoader:
    def __init__(self, config_dir=None):
        if config_dir:
             self.config_dir = config_dir
        else:
             # Default to sibling 'config' directory relative to this file's package
             # Structure: antigravity_framework/utils/config_loader.py -> antigravity_framework/config/
             base_path = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
             self.config_dir = os.path.join(base_path, 'config')
        
        self.logger = logging.getLogger(__name__)
        self.golden_dict = {}
        self._load_golden_dict()

    def _load_golden_dict(self):
        """
        Loads the golden dictionary JSON file.
        """
        file_path = os.path.join(self.config_dir, 'golden_dict.json')
        try:
            if os.path.exists(file_path):
                with open(file_path, 'r', encoding='utf-8') as f:
                    self.golden_dict = json.load(f)
                self.logger.info(f"Loaded Golden Dictionary from {file_path}")
            else:
                self.logger.warning(f"Golden Dictionary not found at {file_path}")
        except Exception as e:
            self.logger.error(f"Failed to load Golden Dictionary: {e}")

    def get_expected_text(self, screen_name):
        """
        Retrieves the list of expected text strings for a given screen/state name.
        :param screen_name: Key in the JSON (e.g., 'HomePage')
        :return: List of strings or Empty List
        """
        return self.golden_dict.get(screen_name, [])

    def get_all_screens(self):
        """
        Returns all known screen keys.
        """
        return list(self.golden_dict.keys())

# Example Usage Singleton
# config = ConfigLoader()
# expected = config.get_expected_text("HomePage")
