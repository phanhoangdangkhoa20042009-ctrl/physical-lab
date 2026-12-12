import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Sliders, HelpCircle, Activity, Waves, Settings, Info, Play, Pause } from 'lucide-react';

// Wavelength to RGB conversion helper
const wavelengthToRGB = (nm: number): { r: number; g: number; b: number } => {
    let r = 0, g = 0, b = 0;
    if (nm >= 380 && nm < 440) {
        r = -(nm - 440) / (440 - 380);
        b = 1.0;
    } else if (nm >= 440 && nm < 490) {
        g = (nm - 440) / (490 - 440);
        b = 1.0;
    } else if (nm >= 490 && nm < 510) {
        g = 1.0;
        b = -(nm - 510) / (510 - 490);
    } else if (nm >= 510 && nm < 580) {
        r = (nm - 510) / (580 - 510);
        g = 1.0;
    } else if (nm >= 580 && nm < 645) {
        r = 1.0;
        g = -(nm - 645) / (645 - 580);
    } else if (nm >= 645 && nm <= 780) {
        r = 1.0;
    }

    // Intensity correction factor at spectral limits
    let factor = 0;
    if (nm >= 380 && nm < 420) {
        factor = 0.3 + 0.7 * (nm - 380) / (420 - 380);
    } else if (nm >= 420 && nm < 701) {
        factor = 1.0;
    } else if (nm >= 701 && nm <= 780) {
        factor = 0.3 + 0.7 * (780 - nm) / (780 - 701);
    }

    return {
        r: Math.round(r * factor * 255),
        g: Math.round(g * factor * 255),
        b: Math.round(b * factor * 255)
    };
};

const getWaterColor = (val: number): { r: number; g: number; b: number } => {
    const v = Math.max(-1.0, Math.min(1.0, val));
    let r = 0, g = 0, b = 0;
    if (v >= 0) {
        r = Math.round(10 + v * 90);
        g = Math.round(25 + v * 195);
        b = Math.round(47 + v * 208);
    } else {
        const t = -v;
        r = Math.round(10 - t * 8);
        g = Math.round(25 - t * 20);
        b = Math.round(47 - t * 32);
    }
    return { r, g, b };
};

const SlitLab2D: React.FC = () => {
    const [waveType, setWaveType] = useState<'light' | 'water'>('light');
    const [isPaused, setIsPaused] = useState<boolean>(false);
    const [mode, setMode] = useState<'single' | 'double'>('double');
    
    // Light Wave parameters
    const [wavelength, setWavelength] = useState<number>(550); // nm
    const [slitWidth, setSlitWidth] = useState<number>(80);    // μm
    const [slitSep, setSlitSep] = useState<number>(0.4);      // mm
    const [screenDist, setScreenDist] = useState<number>(1.8);  // m

    // Water Wave parameters
    const [waterWavelength, setWaterWavelength] = useState<number>(2.5); // cm
    const [waterSlitWidth, setWaterSlitWidth] = useState<number>(1.5);    // cm
    const [waterSlitSep, setWaterSlitSep] = useState<number>(4.0);      // cm
    const [waterSensorDist, setWaterSensorDist] = useState<number>(20.0);  // cm

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const timeRef = useRef<number>(0);

    // Derived physics values (Vietnamese curriculum)
    const fringeSpacing = useMemo(() => {
        if (mode === 'single') return null;
        const lambda = wavelength * 1e-9;
        const L = screenDist;
        const d = slitSep * 1e-3;
        return (lambda * L) / d; // meters
    }, [mode, wavelength, slitSep, screenDist]);

    // Color code corresponding to the current wavelength
    const spectralColor = useMemo(() => {
        const { r, g, b } = wavelengthToRGB(wavelength);
        return `rgb(${r}, ${g}, ${b})`;
    }, [wavelength]);

    const draw = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (!isPaused) {
            timeRef.current += 0.05;
        }
        const time = timeRef.current;

        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Layout parameters
        const xSourceEnd = w * 0.2;
        const xBarrier = w * 0.25;
        const xScreen = w * 0.75;
        const xGraphEnd = w * 0.98;
        const yMid = h / 2;

        if (waveType === 'light') {
            // ----------------------------------------------------
            // LIGHT WAVE MODE
            // ----------------------------------------------------
            ctx.fillStyle = '#05050a';
            ctx.fillRect(0, 0, w, h);

            // Draw source waves (planar wave propagation towards barrier)
            ctx.strokeStyle = spectralColor;
            ctx.lineWidth = 1.5;
            ctx.globalAlpha = 0.25;
            
            const numSourceLines = 8;
            for (let i = 0; i < numSourceLines; i++) {
                const lineX = ((time * 12 + i * 25) % xSourceEnd);
                ctx.beginPath();
                ctx.moveTo(lineX, 10);
                ctx.lineTo(lineX, h - 10);
                ctx.stroke();
            }

            // Draw laser source block on the left
            ctx.globalAlpha = 1.0;
            ctx.fillStyle = '#1e1b4b';
            ctx.fillRect(5, yMid - 25, 25, 50);
            ctx.strokeStyle = '#4338ca';
            ctx.strokeRect(5, yMid - 25, 25, 50);
            
            ctx.fillStyle = spectralColor;
            ctx.beginPath();
            ctx.arc(30, yMid, 8, 0, Math.PI * 2);
            ctx.fill();

            // 2. Draw Barrier (khe hẹp)
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(xBarrier - 6, 0, 12, h);
            ctx.strokeStyle = '#475569';
            ctx.strokeRect(xBarrier - 6, 0, 12, h);

            // Slits positioning (scaled for rendering)
            let slits: number[] = [];
            const visualSlitWidth = Math.max(2, slitWidth * 0.15); // scaled visual representation
            
            if (mode === 'single') {
                slits = [yMid];
            } else {
                const visualSlitSep = Math.max(15, slitSep * 90); // scaled visual separation
                slits = [yMid - visualSlitSep / 2, yMid + visualSlitSep / 2];
            }

            // Clear barrier for slits
            ctx.fillStyle = '#05050a';
            slits.forEach(slitY => {
                ctx.fillRect(xBarrier - 8, slitY - visualSlitWidth / 2, 16, visualSlitWidth);
            });

            // 3. Draw Huygens propagated wavelets
            ctx.strokeStyle = spectralColor;
            ctx.globalAlpha = 0.15;
            const waveSpeed = 2.0;
            const numWavelets = 12;

            slits.forEach(slitY => {
                for (let i = 0; i < numWavelets; i++) {
                    const radius = ((time * waveSpeed + i * 18) % (xScreen - xBarrier));
                    if (radius > 0) {
                        ctx.beginPath();
                        ctx.arc(xBarrier, slitY, radius, -Math.PI / 2, Math.PI / 2);
                        ctx.stroke();
                    }
                }
            });

            // 4. Calculate Intensity Pattern & Draw Screen and Graph
            const yMaxPhysical = 0.015;
            const L = screenDist;
            const d = slitSep * 1e-3;
            const wSlit = slitWidth * 1e-6;
            const lambda = wavelength * 1e-9;
            const rgb = wavelengthToRGB(wavelength);

            const points: { x: number; y: number }[] = [];
            const screenWidth = 35;
            const imageData = ctx.createImageData(screenWidth, h);

            for (let y = 0; y < h; y++) {
                const dyPixel = y - yMid;
                const yPhysical = (dyPixel / (h / 2)) * yMaxPhysical;

                const alphaVal = (Math.PI * wSlit * yPhysical) / (lambda * L);
                const diffractionFactor = alphaVal === 0 ? 1.0 : Math.pow(Math.sin(alphaVal) / alphaVal, 2);

                let intensity = diffractionFactor;

                if (mode === 'double') {
                    const beta = (Math.PI * d * yPhysical) / (lambda * L);
                    const interferenceFactor = Math.pow(Math.cos(beta), 2);
                    intensity *= interferenceFactor;
                }

                intensity = Math.max(0, Math.min(1, intensity));

                const alphaByte = Math.round(intensity * 255);
                for (let sx = 0; sx < screenWidth; sx++) {
                    const pixelIndex = (y * screenWidth + sx) * 4;
                    imageData.data[pixelIndex] = rgb.r;
                    imageData.data[pixelIndex + 1] = rgb.g;
                    imageData.data[pixelIndex + 2] = rgb.b;
                    imageData.data[pixelIndex + 3] = alphaByte;
                }

                const graphX = xScreen + screenWidth + 20 + intensity * (xGraphEnd - (xScreen + screenWidth + 25));
                points.push({ x: graphX, y });
            }

            ctx.putImageData(imageData, xScreen, 0);

            // Draw Screen Borders
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1;
            ctx.strokeRect(xScreen, 0, screenWidth, h);

            // Draw Intensity Graph
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
            ctx.beginPath();
            ctx.moveTo(xScreen + screenWidth + 20, 0);
            ctx.lineTo(xScreen + screenWidth + 20, h);
            ctx.stroke();

            ctx.strokeStyle = spectralColor;
            ctx.lineWidth = 2;
            ctx.shadowColor = spectralColor;
            ctx.shadowBlur = 5;
            ctx.beginPath();
            points.forEach((p, idx) => {
                if (idx === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            });
            ctx.stroke();
            ctx.shadowBlur = 0;

            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText('NGUỒN SÁNG', 10, yMid - 30);
            ctx.fillText('MÀN CHẮN', xBarrier - 25, 20);
            ctx.fillText('MÀN QUAN SÁT', xScreen - 15, 20);
            ctx.fillText('ĐỒ THỊ CƯỜNG ĐỘ', xScreen + screenWidth + 25, 20);
        } else {
            // ----------------------------------------------------
            // WATER WAVE MODE
            // ----------------------------------------------------
            const wTemp = Math.floor(xScreen / 3);
            const hTemp = Math.floor(h / 3);
            
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = wTemp;
            tempCanvas.height = hTemp;
            const tempCtx = tempCanvas.getContext('2d');
            if (tempCtx) {
                const imgData = tempCtx.createImageData(wTemp, hTemp);
                
                const visualSlitWidth = Math.max(3, waterSlitWidth * 4.0);
                const xBarrierTemp = xBarrier / 3;
                
                let slitsTemp: number[] = [];
                if (mode === 'single') {
                    slitsTemp = [hTemp / 2];
                } else {
                    const visualSlitSep = Math.max(7, waterSlitSep * 2.7);
                    slitsTemp = [hTemp / 2 - visualSlitSep / 2, hTemp / 2 + visualSlitSep / 2];
                }
                
                const k = (2 * Math.PI) / (waterWavelength * 5.0);
                const omega = 6.0;

                for (let y = 0; y < hTemp; y++) {
                    for (let x = 0; x < wTemp; x++) {
                        const pixelIndex = (y * wTemp + x) * 4;
                        
                        if (x >= xBarrierTemp - 2 && x <= xBarrierTemp + 2) {
                            let inSlit = false;
                            for (let s = 0; s < slitsTemp.length; s++) {
                                if (Math.abs(y - slitsTemp[s]) <= visualSlitWidth / 2) {
                                    inSlit = true;
                                    break;
                                }
                            }
                            
                            if (!inSlit) {
                                imgData.data[pixelIndex] = 30;
                                imgData.data[pixelIndex + 1] = 41;
                                imgData.data[pixelIndex + 2] = 59;
                                imgData.data[pixelIndex + 3] = 255;
                                continue;
                            }
                        }
                        
                        let val = 0.0;
                        if (x < xBarrierTemp) {
                            val = Math.sin(x * k - time * omega);
                        } else {
                            if (mode === 'single') {
                                const ys = hTemp / 2;
                                const rx = x - xBarrierTemp;
                                const ry = y - ys;
                                const r = Math.sqrt(rx * rx + ry * ry);
                                if (r > 0) {
                                    const theta = Math.atan2(ry, rx);
                                    const alphaVal = Math.PI * (waterSlitWidth / waterWavelength) * Math.sin(theta);
                                    const diff = alphaVal === 0 ? 1.0 : Math.sin(alphaVal) / alphaVal;
                                    const decay = 1.0 / (1.0 + r * 0.05);
                                    val = diff * decay * Math.sin(r * k - time * omega);
                                }
                            } else {
                                const ys1 = slitsTemp[0];
                                const ys2 = slitsTemp[1];
                                
                                const rx1 = x - xBarrierTemp;
                                const ry1 = y - ys1;
                                const r1 = Math.sqrt(rx1 * rx1 + ry1 * ry1);
                                
                                const rx2 = x - xBarrierTemp;
                                const ry2 = y - ys2;
                                const r2 = Math.sqrt(rx2 * rx2 + ry2 * ry2);
                                
                                let val1 = 0;
                                let val2 = 0;
                                
                                if (r1 > 0) {
                                    const theta1 = Math.atan2(ry1, rx1);
                                    const alpha1 = Math.PI * (waterSlitWidth / waterWavelength) * Math.sin(theta1);
                                    const diff1 = alpha1 === 0 ? 1.0 : Math.sin(alpha1) / alpha1;
                                    const decay1 = 1.0 / (1.0 + r1 * 0.05);
                                    val1 = diff1 * decay1 * Math.sin(r1 * k - time * omega);
                                }
                                
                                if (r2 > 0) {
                                    const theta2 = Math.atan2(ry2, rx2);
                                    const alpha2 = Math.PI * (waterSlitWidth / waterWavelength) * Math.sin(theta2);
                                    const diff2 = alpha2 === 0 ? 1.0 : Math.sin(alpha2) / alpha2;
                                    const decay2 = 1.0 / (1.0 + r2 * 0.05);
                                    val2 = diff2 * decay2 * Math.sin(r2 * k - time * omega);
                                }
                                
                                val = (val1 + val2) * 0.5;
                            }
                        }
                        
                        const { r, g, b } = getWaterColor(val);
                        imgData.data[pixelIndex] = r;
                        imgData.data[pixelIndex + 1] = g;
                        imgData.data[pixelIndex + 2] = b;
                        imgData.data[pixelIndex + 3] = 255;
                    }
                }
                
                tempCtx.putImageData(imgData, 0, 0);
                
                ctx.imageSmoothingEnabled = true;
                ctx.drawImage(tempCanvas, 0, 0, xScreen, h);
            }
            
            ctx.fillStyle = 'rgba(34, 211, 238, 0.2)';
            ctx.fillRect(5, 10, 15, h - 20);
            ctx.strokeStyle = '#06b6d4';
            ctx.strokeRect(5, 10, 15, h - 20);

            ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(xScreen, 0);
            ctx.lineTo(xScreen, h);
            ctx.stroke();
            ctx.setLineDash([]);

            const sensorWidth = 10;
            const sensorImageData = ctx.createImageData(sensorWidth, h);
            const k_sensor = (2 * Math.PI) / (waterWavelength * 15.0);

            const envelopePoints: { x: number; y: number }[] = [];
            const instPoints: { x: number; y: number }[] = [];
            const graphWidthScale = xGraphEnd - (xScreen + sensorWidth + 25);

            for (let y = 0; y < h; y++) {
                const ry = y - yMid;
                
                let eta = 0.0;
                let A_env = 0.0;
                
                const rx = xScreen - xBarrier;
                if (mode === 'single') {
                    const r = Math.sqrt(rx * rx + ry * ry);
                    const theta = Math.atan2(ry, rx);
                    const alphaVal = Math.PI * (waterSlitWidth / waterWavelength) * Math.sin(theta);
                    const diff = alphaVal === 0 ? 1.0 : Math.sin(alphaVal) / alphaVal;
                    const decay = 1.0 / (1.0 + r * 0.015);
                    A_env = Math.abs(diff * decay);
                    eta = A_env * Math.sin(r * k_sensor - time * 6.0);
                } else {
                    const visualSlitSep = Math.max(15, waterSlitSep * 8.0);
                    const ys1 = yMid - visualSlitSep / 2;
                    const ys2 = yMid + visualSlitSep / 2;
                    
                    const r1 = Math.sqrt(rx * rx + (y - ys1) * (y - ys1));
                    const r2 = Math.sqrt(rx * rx + (y - ys2) * (y - ys2));
                    
                    const theta1 = Math.atan2(y - ys1, rx);
                    const theta2 = Math.atan2(y - ys2, rx);
                    
                    const alpha1 = Math.PI * (waterSlitWidth / waterWavelength) * Math.sin(theta1);
                    const diff1 = alpha1 === 0 ? 1.0 : Math.sin(alpha1) / alpha1;
                    const decay1 = 1.0 / (1.0 + r1 * 0.015);
                    const A1 = diff1 * decay1;
                    
                    const alpha2 = Math.PI * (waterSlitWidth / waterWavelength) * Math.sin(theta2);
                    const diff2 = alpha2 === 0 ? 1.0 : Math.sin(alpha2) / alpha2;
                    const decay2 = 1.0 / (1.0 + r2 * 0.015);
                    const A2 = diff2 * decay2;
                    
                    const phaseDiff = k_sensor * (r1 - r2);
                    A_env = 0.5 * Math.sqrt(A1 * A1 + A2 * A2 + 2 * A1 * A2 * Math.cos(phaseDiff));
                    eta = 0.5 * (A1 * Math.sin(r1 * k_sensor - time * 6.0) + A2 * Math.sin(r2 * k_sensor - time * 6.0));
                }

                const { r, g, b } = getWaterColor(eta);
                for (let sx = 0; sx < sensorWidth; sx++) {
                    const pixelIndex = (y * sensorWidth + sx) * 4;
                    sensorImageData.data[pixelIndex] = r;
                    sensorImageData.data[pixelIndex + 1] = g;
                    sensorImageData.data[pixelIndex + 2] = b;
                    sensorImageData.data[pixelIndex + 3] = 255;
                }

                const graphBaseX = xScreen + sensorWidth + 20;
                const envX = graphBaseX + A_env * graphWidthScale;
                const instX = graphBaseX + (eta + 1.0) * 0.5 * graphWidthScale;
                
                envelopePoints.push({ x: envX, y });
                instPoints.push({ x: instX, y });
            }

            ctx.putImageData(sensorImageData, xScreen, 0);

            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 1;
            ctx.strokeRect(xScreen, 0, sensorWidth, h);

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.beginPath();
            ctx.moveTo(xScreen + sensorWidth + 20, 0);
            ctx.lineTo(xScreen + sensorWidth + 20, h);
            ctx.stroke();

            ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([2, 2]);
            ctx.beginPath();
            envelopePoints.forEach((p, idx) => {
                if (idx === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            });
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.strokeStyle = '#06b6d4';
            ctx.lineWidth = 2.5;
            ctx.shadowColor = '#06b6d4';
            ctx.shadowBlur = 4;
            ctx.beginPath();
            instPoints.forEach((p, idx) => {
                if (idx === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            });
            ctx.stroke();
            ctx.shadowBlur = 0;

            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 9px sans-serif';
            ctx.fillText('BỘ PHÁT SÓNG PHẲNG', 10, yMid - 30);
            ctx.fillText('MÀN CHẮN KHE', xBarrier - 35, 20);
            ctx.fillText('CẢM BIẾN SÓNG', xScreen - 15, 20);
            ctx.fillText('BIÊN ĐỘ DAO ĐỘNG', xScreen + sensorWidth + 25, 20);
        }

        animationFrameRef.current = requestAnimationFrame(draw);
    }, [mode, wavelength, slitWidth, slitSep, screenDist, spectralColor, waveType, isPaused, waterWavelength, waterSlitWidth, waterSlitSep, waterSensorDist]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        
        const resizeCanvas = () => {
            const rect = canvas.parentElement?.getBoundingClientRect();
            canvas.width = (rect?.width || 800) * window.devicePixelRatio;
            canvas.height = (rect?.height || 500) * window.devicePixelRatio;
            canvas.style.width = '100%';
            canvas.style.height = '100%';
            const ctx = canvas.getContext('2d');
            ctx?.scale(window.devicePixelRatio, window.devicePixelRatio);
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        animationFrameRef.current = requestAnimationFrame(draw);

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [draw]);

    return (
        <div className="flex flex-row h-full w-full bg-[#050508] relative font-sans overflow-hidden text-slate-200">
            {/* Control Sidebar */}
            <div className="w-[320px] shrink-0 flex flex-col h-full border-r border-white/10 z-20 shadow-[10px_0_40px_rgba(0,0,0,0.5)] bg-[#0a0f18] p-6 overflow-y-auto custom-scroll">
                <div className="border-b border-white/10 pb-4 mb-6">
                    <h2 className="text-sm font-bold text-white font-display flex items-center gap-2">
                        <Waves className="text-purple-400" size={20} />
                        Giao Thoa Khe Sáng & Nước
                    </h2>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-bold">Thí nghiệm Y-âng & Nhiễu xạ</p>
                </div>

                <div className="space-y-6">
                    {/* Wave Type Toggle */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Loại sóng</label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => setWaveType('light')}
                                className={`py-2 rounded-lg text-[10px] font-bold transition-all border ${waveType === 'light' ? 'bg-purple-600/20 border-purple-500 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'bg-transparent border-white/10 text-slate-400 hover:bg-white/5'}`}
                            >
                                Sóng ánh sáng
                            </button>
                            <button
                                onClick={() => setWaveType('water')}
                                className={`py-2 rounded-lg text-[10px] font-bold transition-all border ${waveType === 'water' ? 'bg-purple-600/20 border-purple-500 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'bg-transparent border-white/10 text-slate-400 hover:bg-white/5'}`}
                            >
                                Sóng nước
                            </button>
                        </div>
                    </div>

                    {/* Mode Toggle */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Loại thí nghiệm</label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => setMode('single')}
                                className={`py-2 rounded-lg text-[10px] font-bold transition-all border ${mode === 'single' ? 'bg-purple-600/20 border-purple-500 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'bg-transparent border-white/10 text-slate-400 hover:bg-white/5'}`}
                            >
                                Nhiễu xạ (1 khe)
                            </button>
                            <button
                                onClick={() => setMode('double')}
                                className={`py-2 rounded-lg text-[10px] font-bold transition-all border ${mode === 'double' ? 'bg-purple-600/20 border-purple-500 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'bg-transparent border-white/10 text-slate-400 hover:bg-white/5'}`}
                            >
                                Giao thoa (2 khe)
                            </button>
                        </div>
                    </div>

                    {waveType === 'light' ? (
                        <>
                            {/* LIGHT MODE SLIDERS */}
                            {/* Wavelength Slider */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <span>Bước sóng (λ)</span>
                                    <span style={{ color: spectralColor }} className="font-mono">{wavelength} nm</span>
                                </div>
                                <input
                                    type="range"
                                    min="380"
                                    max="780"
                                    step="1"
                                    value={wavelength}
                                    onChange={(e) => setWavelength(Number(e.target.value))}
                                    className="neon-slider w-full"
                                    title="Bước sóng ánh sáng. Màu tím ~400nm, đỏ ~700nm"
                                />
                                <div className="flex justify-between text-[8px] text-slate-500 font-mono">
                                    <span>Tím (380nm)</span>
                                    <span>Xanh (520nm)</span>
                                    <span>Đỏ (780nm)</span>
                                </div>
                            </div>

                            {/* Slit Width Slider */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <span>Độ rộng khe (w)</span>
                                    <span className="text-white font-mono">{slitWidth} μm</span>
                                </div>
                                <input
                                    type="range"
                                    min="10"
                                    max="250"
                                    step="2"
                                    value={slitWidth}
                                    onChange={(e) => setSlitWidth(Number(e.target.value))}
                                    className="neon-slider w-full"
                                    title="Bề rộng khe hẹp. w nhỏ hơn làm vân nhiễu xạ lan rộng hơn"
                                />
                            </div>

                            {/* Slit Separation Slider (Double Mode only) */}
                            {mode === 'double' && (
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                        <span>Khoảng cách khe (d)</span>
                                        <span className="text-white font-mono">{slitSep.toFixed(2)} mm</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0.1"
                                        max="1.5"
                                        step="0.05"
                                        value={slitSep}
                                        onChange={(e) => setSlitSep(Number(e.target.value))}
                                        className="neon-slider w-full"
                                        title="Khoảng cách giữa tâm 2 khe. d nhỏ hơn cho khoảng vân rộng hơn"
                                    />
                                </div>
                            )}

                            {/* Screen Distance Slider */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <span>Khoảng cách màn (L)</span>
                                    <span className="text-white font-mono">{screenDist.toFixed(1)} m</span>
                                </div>
                                <input
                                    type="range"
                                    min="0.5"
                                    max="3.0"
                                    step="0.1"
                                    value={screenDist}
                                    onChange={(e) => setScreenDist(Number(e.target.value))}
                                    className="neon-slider w-full"
                                    title="Khoảng cách từ mặt phẳng chứa khe đến màn hứng vân"
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            {/* WATER MODE SLIDERS */}
                            {/* Wavelength Slider */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <span>Bước sóng (λ)</span>
                                    <span className="text-cyan-400 font-mono">{waterWavelength.toFixed(1)} cm</span>
                                </div>
                                <input
                                    type="range"
                                    min="1.0"
                                    max="5.0"
                                    step="0.1"
                                    value={waterWavelength}
                                    onChange={(e) => setWaterWavelength(Number(e.target.value))}
                                    className="neon-slider w-full"
                                    title="Bước sóng sóng nước"
                                />
                                <div className="flex justify-between text-[8px] text-slate-500 font-mono">
                                    <span>1.0 cm</span>
                                    <span>3.0 cm</span>
                                    <span>5.0 cm</span>
                                </div>
                            </div>

                            {/* Slit Width Slider */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <span>Độ rộng khe (w)</span>
                                    <span className="text-white font-mono">{waterSlitWidth.toFixed(1)} cm</span>
                                </div>
                                <input
                                    type="range"
                                    min="0.5"
                                    max="4.0"
                                    step="0.1"
                                    value={waterSlitWidth}
                                    onChange={(e) => setWaterSlitWidth(Number(e.target.value))}
                                    className="neon-slider w-full"
                                    title="Bề rộng khe cản sóng nước"
                                />
                            </div>

                            {/* Slit Separation Slider (Double Mode only) */}
                            {mode === 'double' && (
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                        <span>Khoảng cách khe (d)</span>
                                        <span className="text-white font-mono">{waterSlitSep.toFixed(1)} cm</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="2.0"
                                        max="8.0"
                                        step="0.2"
                                        value={waterSlitSep}
                                        onChange={(e) => setWaterSlitSep(Number(e.target.value))}
                                        className="neon-slider w-full"
                                        title="Khoảng cách giữa 2 khe nước"
                                    />
                                </div>
                            )}

                            {/* Screen/Sensor Distance Slider */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <span>Khoảng cách cảm biến (L)</span>
                                    <span className="text-white font-mono">{waterSensorDist.toFixed(1)} cm</span>
                                </div>
                                <input
                                    type="range"
                                    min="10.0"
                                    max="30.0"
                                    step="0.5"
                                    value={waterSensorDist}
                                    onChange={(e) => setWaterSensorDist(Number(e.target.value))}
                                    className="neon-slider w-full"
                                    title="Khoảng cách từ khe đến trục cảm biến đo biên độ"
                                />
                            </div>
                        </>
                    )}

                    {/* Simulation Control Section */}
                    <div className="space-y-2 pt-4 border-t border-white/10">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mô phỏng</label>
                        <button 
                            onClick={() => setIsPaused(!isPaused)} 
                            className={`w-full py-2.5 rounded-lg text-[10px] font-bold flex items-center justify-center gap-2 transition-all ${isPaused ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50 shadow-[0_0_15px_rgba(234,179,8,0.15)]' : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'}`}
                        >
                            {isPaused ? <><Play size={14} /> Tiếp tục</> : <><Pause size={14} /> Tạm dừng</>}
                        </button>
                    </div>

                    {/* Physics Formula Card */}
                    <div className="pt-4 border-t border-white/10 space-y-3">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                            <Info size={14} className="text-purple-400" />
                            Thông số lý thuyết
                        </h4>
                        
                        {waveType === 'light' ? (
                            mode === 'double' && fringeSpacing !== null ? (
                                <div className="bg-purple-950/20 border border-purple-500/20 rounded-xl p-3 space-y-2">
                                    <div className="text-[10px] font-bold text-purple-300">Khoảng vân (fringe spacing):</div>
                                    <div className="font-mono text-lg text-white font-bold">i = {(fringeSpacing * 1000).toFixed(3)} mm</div>
                                    <div className="text-[9px] text-slate-400 leading-relaxed">
                                        Công thức: <code className="text-white bg-black/40 px-1 py-0.5 rounded">i = λL / d</code>
                                        <br />
                                        Trong đó:
                                        <ul className="list-disc list-inside mt-1 space-y-0.5">
                                            <li>λ = {wavelength} nm (bước sóng)</li>
                                            <li>L = {screenDist.toFixed(1)} m (kc màn)</li>
                                            <li>d = {slitSep.toFixed(2)} mm (kc 2 khe)</li>
                                        </ul>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-purple-950/20 border border-purple-500/20 rounded-xl p-3 space-y-2">
                                    <div className="text-[10px] font-bold text-purple-300">Độ rộng vân trung tâm:</div>
                                    <div className="font-mono text-lg text-white font-bold">2x₀ = {((wavelength * 1e-9 * screenDist / (slitWidth * 1e-6)) * 2000).toFixed(2)} mm</div>
                                    <div className="text-[9px] text-slate-400 leading-relaxed">
                                        Công thức góc mở: <code className="text-white bg-black/40 px-1 py-0.5 rounded">sinθ = λ / w</code>
                                        <br />
                                        Bề rộng cực đại trung tâm gấp đôi khoảng cách từ vân cực tiểu thứ nhất đến vân trung tâm.
                                    </div>
                                </div>
                            )
                        ) : (
                            mode === 'double' ? (
                                <div className="bg-cyan-950/20 border border-cyan-500/20 rounded-xl p-3 space-y-2">
                                    <div className="text-[10px] font-bold text-cyan-300">Giao thoa sóng nước qua 2 khe:</div>
                                    <div className="text-[9px] text-slate-400 leading-relaxed space-y-1">
                                        <div>Hai khe đóng vai trò là hai nguồn kết hợp cùng pha phát sóng nước tròn.</div>
                                        <div className="mt-2 text-white font-semibold">Công thức hiệu đường đi cực đại (Bụng sóng):</div>
                                        <div className="font-mono text-xs text-cyan-400 bg-black/40 px-2 py-1 rounded">Δd = d₁ - d₂ = kλ</div>
                                        <div className="text-white font-semibold mt-1">Công thức hiệu đường đi cực tiểu (Nút sóng):</div>
                                        <div className="font-mono text-xs text-cyan-400 bg-black/40 px-2 py-1 rounded">Δd = d₁ - d₂ = (k + 0,5)λ</div>
                                        <div className="pt-1">
                                            Với bước sóng hiện tại: <code className="text-white">λ = {waterWavelength.toFixed(1)} cm</code>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-cyan-950/20 border border-cyan-500/20 rounded-xl p-3 space-y-2">
                                    <div className="text-[10px] font-bold text-cyan-300">Nhiễu xạ sóng nước qua 1 khe:</div>
                                    <div className="text-[9px] text-slate-400 leading-relaxed space-y-1">
                                        <div>Khi truyền qua khe hẹp có độ rộng <code className="text-white">w = {waterSlitWidth.toFixed(1)} cm</code> xấp xỉ bước sóng <code className="text-white">λ = {waterWavelength.toFixed(1)} cm</code>, sóng sẽ bị nhiễu xạ lan rộng ra phía sau khe.</div>
                                        <div className="mt-1">Kích thước khe càng nhỏ (<code className="text-white">w ≤ λ</code>) thì hiện tượng nhiễu xạ lan rộng càng rõ nét.</div>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </div>

            {/* Canvas Viewport */}
            <div className="flex-1 relative shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] z-10">
                <canvas ref={canvasRef} className="block w-full h-full" />
                
                {/* Floating Play/Pause Button */}
                <div className="absolute bottom-6 right-6 z-30 flex gap-2">
                    <button
                        onClick={() => setIsPaused(!isPaused)}
                        className={`p-3 rounded-xl border backdrop-blur-md transition-all hover:scale-105 flex items-center justify-center shadow-lg ${
                            isPaused 
                            ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400 shadow-yellow-500/10' 
                            : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 shadow-cyan-500/10'
                        }`}
                        title={isPaused ? "Tiếp tục mô phỏng" : "Tạm dừng mô phỏng"}
                    >
                        {isPaused ? <Play size={20} /> : <Pause size={20} />}
                    </button>
                </div>

                {/* Visual Tooltip Overlay */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-[#050508]/60 px-4 py-2 rounded-full text-[10px] text-slate-300 backdrop-blur pointer-events-none flex items-center gap-2 border border-white/10 z-10 uppercase tracking-wider font-bold">
                    <Activity size={14} className="text-purple-400 animate-pulse" />
                    {waveType === 'light' ? 'Biểu diễn sóng Huygens & sự phân bố cường độ sáng trên màn hứng' : 'Biểu diễn sóng Huygens & dao động biên độ sóng nước trên cảm biến'}
                </div>
            </div>
        </div>
    );
};

export default SlitLab2D;
