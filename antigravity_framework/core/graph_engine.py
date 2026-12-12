import hashlib
from collections import deque
import logging

class UINode:
    def __init__(self, element, parent=None):
        self.element = element
        self.parent = parent
        self.children = []
        self.id = self._generate_id()
        self.visited = False

    def _generate_id(self):
        from antigravity_framework.utils import accessibility
        try:
            if isinstance(self.element, str): # Testing stub
                 return hashlib.md5(self.element.encode('utf-8')).hexdigest()
            
            props = accessibility.get_element_properties(self.element)
            raw_id = f"{props['automation_id']}|{props['control_type']}|{props['name']}"
            return hashlib.md5(raw_id.encode('utf-8')).hexdigest()
        except Exception:
            return hashlib.md5(str(id(self.element)).encode('utf-8')).hexdigest()

class Spider:
    def __init__(self, root_element):
        self.logger = logging.getLogger(__name__)
        self.root_node = UINode(root_element) if root_element else None
        self.visited_set = set()
        self.modal_stack = [] # Track active modals

    def crawl(self, start_node=None, depth=0, max_depth=10):
        """
        Recursive traversal logic (The Spider).
        """
        if depth > max_depth:
            self.logger.warning("Max depth reached.")
            return

        current_node = start_node if start_node else self.root_node
        if not current_node:
            return

        # 1. Identify & Register
        if current_node.id in self.visited_set:
            return
        
        self.visited_set.add(current_node.id)
        self.logger.info(f"Visiting Node: {current_node.id} (Depth: {depth})")

        # 2. Check for Modals (Heuristic)
        if self._is_modal(current_node):
            self.logger.info("Modal detected! Pushing to stack.")
            self.modal_stack.append(current_node)
        
        # 3. Enumerate Children (Validation: Button/Menu filtering)
        from antigravity_framework.utils import accessibility
        children_elements = accessibility.enumerate_elements(current_node.element)
        
        for child_elem in children_elements:
            child_node = UINode(child_elem, parent=current_node)
            
            # Filter Logic: Only interested in interactable types for the graph
            if self._is_interactable(child_node):
                current_node.children.append(child_node)
                # Recursive Step
                self.crawl(child_node, depth + 1, max_depth)

        # 4. Handle Modal Closing (Backtracking)
        if self.modal_stack and self.modal_stack[-1] == current_node:
            self._close_modal(current_node)
            self.modal_stack.pop()

    def _is_interactable(self, node):
        """
        Detects if element is a Button, Menu, etc.
        """
        # This logic would use props from accessibility
        # placeholder for brevity
        return True 

    def _is_modal(self, node):
        """
        Heuristic to detect if a window is a modal popup.
        """
        # E.g. check ClassName or WindowStyle
        return False

    def _close_modal(self, node):
        self.logger.info("Closing modal...")
        # from utils import accessibility
        # accessibility.close_window(node.element)
        pass
