import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { Play, Pause, RotateCcw, Box, Circle, Square, MousePointer, Info } from 'lucide-react';

const CustomScenarioBuilder: React.FC = () => {
    const sceneRef = useRef<HTMLDivElement>(null);
    const engineRef = useRef<Matter.Engine | null>(null);
    const renderRef = useRef<Matter.Render | null>(null);
    const runnerRef = useRef<Matter.Runner | null>(null);

    const [isPlaying, setIsPlaying] = useState(true);
    const [selectedTool, setSelectedTool] = useState<string | null>(null);

    // Initialize Matter.js
    useEffect(() => {
        if (!sceneRef.current) return;

        // Module aliases
        const Engine = Matter.Engine,
            Render = Matter.Render,
            Runner = Matter.Runner,
            Bodies = Matter.Bodies,
            Composite = Matter.Composite,
            Mouse = Matter.Mouse,
            MouseConstraint = Matter.MouseConstraint,
            Events = Matter.Events;

        // Create engine
        const engine = Engine.create();
        engineRef.current = engine;

        // Create renderer
        const render = Render.create({
            element: sceneRef.current,
            engine: engine,
            options: {
                width: sceneRef.current.clientWidth,
                height: sceneRef.current.clientHeight,
                background: '#050508',
                wireframes: false, // Important for colors
                showAngleIndicator: false,
            }
        });
        renderRef.current = render;

        // Create runner
        const runner = Runner.create();
        runnerRef.current = runner;

        // Add bodies
        const ground = Bodies.rectangle(render.options.width! / 2, render.options.height! - 20, render.options.width!, 40, {
            isStatic: true,
            render: { fillStyle: '#1e293b' }
        });

        const wallLeft = Bodies.rectangle(0, render.options.height! / 2, 40, render.options.height!, { isStatic: true, render: { fillStyle: '#1e293b' } });
        const wallRight = Bodies.rectangle(render.options.width!, render.options.height! / 2, 40, render.options.height!, { isStatic: true, render: { fillStyle: '#1e293b' } });

        Composite.add(engine.world, [ground, wallLeft, wallRight]);

        // Add Mouse Control
        const mouse = Mouse.create(render.canvas);
        const mouseConstraint = MouseConstraint.create(engine, {
            mouse: mouse,
            constraint: {
                stiffness: 0.2,
                render: {
                    visible: false
                }
            }
        });
        Composite.add(engine.world, mouseConstraint);
        render.mouse = mouse;

        // Start 
        Render.run(render);
        Runner.run(runner, engine);

        // Cleanup
        return () => {
            Render.stop(render);
            Runner.stop(runner);
            if (render.canvas) render.canvas.remove();
        };
    }, []);

    // Handle Resize
    useEffect(() => {
        const handleResize = () => {
            if (renderRef.current && sceneRef.current) {
                renderRef.current.bounds.max.x = sceneRef.current.clientWidth;
                renderRef.current.bounds.max.y = sceneRef.current.clientHeight;
                renderRef.current.options.width = sceneRef.current.clientWidth;
                renderRef.current.options.height = sceneRef.current.clientHeight;
                renderRef.current.canvas.width = sceneRef.current.clientWidth;
                renderRef.current.canvas.height = sceneRef.current.clientHeight;
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Controls
    const togglePlay = () => {
        if (runnerRef.current && engineRef.current) {
            if (isPlaying) {
                Matter.Runner.stop(runnerRef.current);
            } else {
                Matter.Runner.run(runnerRef.current, engineRef.current);
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleReset = () => {
        if (engineRef.current && renderRef.current) {
            Matter.Composite.clear(engineRef.current.world, false);
            Matter.Engine.clear(engineRef.current);

            // Re-add static walls
            const width = renderRef.current.options.width!;
            const height = renderRef.current.options.height!;
            const ground = Matter.Bodies.rectangle(width / 2, height - 20, width, 40, { isStatic: true, render: { fillStyle: '#1e293b' } });
            const wallLeft = Matter.Bodies.rectangle(0, height / 2, 40, height, { isStatic: true, render: { fillStyle: '#1e293b' } });
            const wallRight = Matter.Bodies.rectangle(width, height / 2, 40, height, { isStatic: true, render: { fillStyle: '#1e293b' } });

            // Re-add mouse
            const mouse = Matter.Mouse.create(renderRef.current.canvas);
            const mouseConstraint = Matter.MouseConstraint.create(engineRef.current, {
                mouse: mouse,
                constraint: { stiffness: 0.2, render: { visible: false } }
            });
            renderRef.current.mouse = mouse;

            Matter.Composite.add(engineRef.current.world, [ground, wallLeft, wallRight, mouseConstraint]);

            if (!isPlaying) togglePlay(); // Ensure it runs if stopped
        }
    };

    const addShape = (type: 'box' | 'circle' | 'polygon') => {
        if (!engineRef.current || !renderRef.current) return;

        const width = renderRef.current.options.width!;
        const height = renderRef.current.options.height!;
        const x = width / 2 + (Math.random() - 0.5) * 100;
        const y = 100;

        let body;
        if (type === 'box') {
            body = Matter.Bodies.rectangle(x, y, 60, 60, {
                restitution: 0.7,
                render: { fillStyle: '#a855f7', strokeStyle: '#ffffff', lineWidth: 1 }
            });
        } else if (type === 'circle') {
            body = Matter.Bodies.circle(x, y, 35, {
                restitution: 0.8,
                friction: 0.005,
                render: { fillStyle: '#06b6d4', strokeStyle: '#ffffff', lineWidth: 1 }
            });
        } else {
            body = Matter.Bodies.polygon(x, y, 5, 40, {
                restitution: 0.6,
                render: { fillStyle: '#ef4444', strokeStyle: '#ffffff', lineWidth: 1 }
            });
        }

        Matter.Composite.add(engineRef.current.world, body);
    };

    return (
        <div className="flex h-full w-full bg-[#050508] relative font-sans">
            {/* Sidebar Toolbox */}
            <div className="w-20 bg-[#0a0f18] border-r border-white/10 flex flex-col items-center py-6 gap-4 z-10">
                <div title="Drag Object" className={`p-3 rounded-xl transition-all ${selectedTool === 'move' ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-400 hover:text-white'}`}>
                    <MousePointer size={24} />
                </div>
                <div className="w-8 h-[1px] bg-white/10 my-2"></div>
                <button onClick={() => addShape('box')} title="Add Box" className="p-3 rounded-xl bg-white/5 text-purple-400 hover:bg-purple-500/20 hover:text-purple-300 transition-all">
                    <Square size={24} />
                </button>
                <button onClick={() => addShape('circle')} title="Add Ball" className="p-3 rounded-xl bg-white/5 text-cyan-400 hover:bg-cyan-500/20 hover:text-cyan-300 transition-all">
                    <Circle size={24} />
                </button>
                <button onClick={() => addShape('polygon')} title="Add Polygon" className="p-3 rounded-xl bg-white/5 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all">
                    <Box size={24} />
                </button>
            </div>

            {/* Canvas Area */}
            <div className="flex-1 relative overflow-hidden" ref={sceneRef}>
                <div className="absolute top-4 left-4 z-10 flex gap-2">
                    <button onClick={togglePlay} className={`p-2 rounded-lg border border-white/10 backdrop-blur ${isPlaying ? 'bg-amber-500/20 text-amber-500' : 'bg-green-500/20 text-green-500'} transition-all`}>
                        {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                    </button>
                    <button onClick={handleReset} className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 transition-all">
                        <RotateCcw size={20} />
                    </button>
                </div>

                {/* Overlay Hint */}
                <div className="absolute bottom-6 right-6 z-10 text-xs text-slate-500 flex items-center gap-2 pointer-events-none select-none">
                    <Info size={14} />
                    <span>Click & Drag to move objects. Add shapes from left.</span>
                </div>
            </div>
        </div>
    );
};

export default CustomScenarioBuilder;
