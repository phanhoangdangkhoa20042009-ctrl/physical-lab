
export interface TimelineEvent {
    id: number;
    year: string;
    numericYear: number;
    title: string;
    physicist: string;
    shortDesc: string;
    fullDesc: string;
    highlights: string[]; 
    img: string;
    link?: string;
    category?: string;
}

export interface Scientist {
    id: string;
    name: string;
    life: string;
    field: string;
    desc: string;
    image: string;
}

export interface Formula {
    id: string;
    grade: 10 | 11 | 12; 
    cat: string;
    name: string;
    eq: string;
    intro: string;
    detail: string;
    image?: string;
}

// ... Existing Simulation Types ...
export interface ProjectileParams { v0: number; angle: number; h0: number; g: number; m: number; drag: number; spin: number; elasticity: number; zoom: number; simSpeed: number; }
export interface AnalysisData { flightTime: number; maxHeight: number; range: number; impactVelocity: number; impactAngle: number; }
export interface WaveSource { id: string; name: string; type: 'Sine' | 'Square' | 'Triangle'; x: number; y: number; freq: number; amp: number; phase: number; color: string; }
export interface CapacitorState { circuitMode: string; voltage: number; capacitance: number; charge: number; energy: number; time: number; resistance: number; dielectricK: number; area: number; dist: number; isPlaying: boolean; }
export interface OpticsState { mode: string; componentType: string; focalLength: number; objectDistance: number; }
export interface DoublePendulumState { m1: number; m2: number; l1: number; l2: number; g: number; damping: number; simSpeed: number; theta1_0: number; theta2_0: number; showShadow: boolean; showHeatmap: boolean; showPhaseSpace: boolean; stroboscopic: boolean; showVectors: boolean; isPlaying: boolean; }

export interface ChatMessage {
    role: 'user' | 'ai';
    text: string;
    image?: string;
    isError?: boolean;
}

// --- SECOND BRAIN MODELS ---

export interface Note {
    id: string;
    title: string;
    content: string;
    tags: string[];
    linkedTo: string[];
    lastReviewed: number;
    createdDate: number;
    type: string;
    color: string;
    score?: number;
    totalCards?: number;
}

export interface Flashcard {
    id: string;
    noteId: string;
    
    // Content
    question: string;
    answer: string;
    
    // Type & Options
    type: 'Basic' | 'Quiz' | 'TrueFalse';
    options?: string[];
    correctIndex?: number;
    correctValue?: boolean;

    // SRS Algorithm Fields
    interval: number; // Days
    easeFactor: number; // Multiplier
    nextReview: number; // Timestamp
    repetition: number;
    streak: number;
    status: 'new' | 'learning' | 'reviewing' | 'mastered';
    lastReviewed?: number;
    
    topic?: string;
    
    // Legacy compatibility (optional)
    front?: string;
    back?: string;
}

// 1. Knowledge Graph
export interface GraphNode {
  id: string;
  label: string;
  summary: string;
  type: 'Concept' | 'Formula' | 'Person' | 'Event';
  val?: number; // Visual size
  x?: number;
  y?: number;
}
export interface GraphEdge {
  source: string | GraphNode; // D3 forces might replace string IDs with object references
  target: string | GraphNode;
  relationship: string;
}
export interface KnowledgeGraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// 3. Goal Planning
export interface GoalTask {
  id: string;
  name: string;
  duration: string;
  kpi: string;
  completed: boolean;
}
export interface GoalPhase {
  id: string;
  phase: string; // e.g., "Week 1"
  tasks: GoalTask[];
}
export interface GoalPlan {
  id: string;
  goal: string;
  timeline: GoalPhase[];
  progress: number;
}

// 4. Global Data Store
export interface SecondBrainData {
  graph: KnowledgeGraphData;
  flashcards: Flashcard[];
  goals: GoalPlan[];
  notes: Note[];
}

// REMOVED: Broken global JSX declaration that caused property errors for standard HTML elements.
// R3F elements should use @ts-ignore or local module augmentation if necessary.
