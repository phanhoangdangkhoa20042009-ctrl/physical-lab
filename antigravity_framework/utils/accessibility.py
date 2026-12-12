from pywinauto import Desktop, Application
import pywinauto.findwindows

def get_root_window(app_path=None, title_regex=None):
    """
    Connects to an application and returns the main window wrapper.
    """
    try:
        if app_path:
             # If .py script, we assume it was launched by subprocess and we connect by PID or Title
             # For Mock App, Title is "Physical Lab - Antigravity Test Target"
             if app_path.endswith('.py'):
                 # Wait a moment for app to appear
                 import time
                 time.sleep(2)
                 try:
                     app = Application(backend="uia").connect(title_re=".*Physical Lab.*")
                     return app.top_window()
                 except:
                     # Fallback to Desktop look-up if connect fails
                     return Desktop(backend="uia").window(title_re=".*Physical Lab.*")

             else:
                app = Application(backend="uia").start(app_path)
                return app.top_window()
        elif title_regex:
            app = Application(backend="uia").connect(title_re=title_regex)
            return app.top_window()
    except Exception as e:
        print(f"Error connecting to app: {e}")
        return None

def enumerate_elements(window_handle):
    """
    Recursively finds all interactable elements.
    Returns a flat list or generator of elements.
    """
    elements = []
    if not window_handle:
        return elements

    # Use pywinauto's descendants()
    # We want generic wrappers to access properties like automation_id
    try:
        # Filtering for interesting control types
        control_types = [
            'Button', 'Edit', 'CheckBox', 'RadioButton', 
            'ComboBox', 'List', 'MenuItem', 'ScrollBar'
        ]
        
        # This can be slow for large apps
        descendants = window_handle.descendants()
        
        for child in descendants:
            if child.element_info.control_type in control_types:
                elements.append(child)
                
    except Exception as e:
        print(f"Error enumerating elements: {e}")
        
    return elements

def get_element_properties(element):
    """
    Extracts stable ID and state from a pywinauto element.
    """
    props = {
        'automation_id': element.element_info.automation_id,
        'control_type': element.element_info.control_type,
        'name': element.element_info.name,
        'rectangle': element.rectangle(),
        'is_enabled': element.is_enabled(),
        'is_visible': element.is_visible()
    }
    return props
