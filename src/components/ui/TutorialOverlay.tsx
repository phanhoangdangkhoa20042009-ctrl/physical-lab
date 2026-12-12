import React, { useState, useEffect } from 'react';

export const TutorialOverlay = () => {
    const [step, setStep] = useState(0);
    const [visible, setVisible] = useState(true);

    const steps = [
        {
            title: "Welcome to Hydro Lab",
            text: "This highly realistic simulation lets you explore Faraday's Law of Induction.",
            position: "center"
        },
        {
            title: "Controls",
            text: "Use the Control Panel (⚙️) to adjust Water Flow, Magnet Strength, and Coil Loops.",
            position: "top-right"
        },
        {
            title: "Physics",
            text: "Watch the Turbine spin the Magnet. The changing magnetic flux induces Current in the Coil (Yellow particles).",
            position: "bottom-center"
        },
        {
            title: "Visuals",
            text: "Toggle 'Field Lines' or 'Compass' to see the invisible magnetic field!",
            position: "center"
        }
    ];

    if (!visible) return null;

    return (
        <div className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto" />

            {/* Modal */}
            <div className={`relative bg-gradient-to-br from-gray-900 to-gray-800 border border-cyan-500/30 p-8 rounded-2xl shadow-2xl max-w-md pointer-events-auto transition-all duration-500 
                ${steps[step].position === 'top-right' ? 'absolute top-20 right-80' : ''}
                ${steps[step].position === 'bottom-center' ? 'absolute bottom-40' : ''}
            `}>
                <h2 className="text-2xl font-bold text-cyan-400 mb-4">{steps[step].title}</h2>
                <p className="text-gray-300 leading-relaxed mb-6">{steps[step].text}</p>

                <div className="flex justify-between items-center">
                    <div className="flex gap-1">
                        {steps.map((_, i) => (
                            <div key={i} className={`h-1.5 rounded-full transition-all ${i === step ? 'w-8 bg-cyan-400' : 'w-2 bg-gray-600'}`} />
                        ))}
                    </div>

                    <button
                        onClick={() => {
                            if (step < steps.length - 1) setStep(step + 1);
                            else setVisible(false);
                        }}
                        className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-lg font-semibold shadow-lg shadow-cyan-500/20 transition-all hover:scale-105"
                    >
                        {step < steps.length - 1 ? "Next →" : "Start Experiment 🚀"}
                    </button>
                </div>

                {/* Skip */}
                <button onClick={() => setVisible(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white text-sm">
                    Skip
                </button>
            </div>
        </div>
    );
};
