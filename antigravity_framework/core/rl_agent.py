import numpy as np
import random
import hashlib

class RLAgentStub:
    def __init__(self, alpha=0.1, gamma=0.9, epsilon=0.1):
        """
        Q-Learning Agent Stub.
        :param alpha: Learning Rate
        :param gamma: Discount Factor
        :param epsilon: Exploration Rate
        """
        self.q_table = {} # Map StateHash -> {ActionID -> Q-Value}
        self.alpha = alpha
        self.gamma = gamma
        self.epsilon = epsilon
        self.actions = [] # List of possible actions (e.g., Grid coords or Element IDs)

    def get_state_hash(self, screenshot_data):
        """
        State Abstraction: Hashes the screenshot (pixels) to represent the State.
        """
        if isinstance(screenshot_data, (bytes, bytearray)):
             return hashlib.md5(screenshot_data).hexdigest()
        # Stub for file path
        return hashlib.md5(str(screenshot_data).encode('utf-8')).hexdigest()

    def choose_action(self, state):
        """
        Epsilon-Greedy Policy.
        """
        self._ensure_state_in_table(state)
        
        # Explore
        if random.uniform(0, 1) < self.epsilon:
            return random.choice(self.actions) if self.actions else None
        
        # Exploit: Choose action with max Q-value
        best_action = max(self.q_table[state], key=self.q_table[state].get)
        return best_action

    def learn(self, state, action, reward, next_state):
        """
        Q-Learning Update Rule:
        Q(s,a) <- Q(s,a) + alpha * [reward + gamma * max(Q(s', a')) - Q(s,a)]
        """
        self._ensure_state_in_table(state)
        self._ensure_state_in_table(next_state)
        
        old_value = self.q_table[state][action]
        next_max = max(self.q_table[next_state].values())
        
        new_value = old_value + self.alpha * (reward + self.gamma * next_max - old_value)
        self.q_table[state][action] = new_value

    def _ensure_state_in_table(self, state):
        if state not in self.q_table:
            # Initialize actions with 0.0
            self.q_table[state] = {a: 0.0 for a in self.actions}

    def set_available_actions(self, actions_list):
        """
        Updates the action space for the current context.
        Actions could be 'Click(x,y)' tuples.
        """
        self.actions = actions_list
