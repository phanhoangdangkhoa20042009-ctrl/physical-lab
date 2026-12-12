export class OscilloscopeRingBuffer {
    public readonly buffer: Float32Array;
    public head: number = 0;
    public readonly capacity: number;
    public readonly channels: number = 4;
    
    // Trigger State
    private lastTriggerTime: number = 0;
    private holdoffMs: number = 200;
    private triggerLevel: number = 2.5; // 2.5V
    private autoMode: boolean = true;
    public lastValue: number = 0; // Public to allow reading latest V_C directly
    
    // Pre-allocated snapshot buffer to avoid garbage collection
    private readonly snapshotBuffer: Float32Array;
    
    public onTrigger?: (data: Float32Array) => void;

    constructor(size = 10000) {
        this.capacity = size * this.channels; // Channels: Time, U_in, U_C, I
        this.buffer = new Float32Array(this.capacity);
        this.snapshotBuffer = new Float32Array(this.capacity);
    }

    public pushSample(time: number, u_in: number, u_c: number, current: number) {
        this.buffer[this.head] = time;
        this.buffer[this.head + 1] = u_in;
        this.buffer[this.head + 2] = u_c;
        this.buffer[this.head + 3] = current;
        
        this.checkTrigger(time, u_c);
        
        this.head = (this.head + this.channels) % this.capacity; // Circular overwrite
        this.lastValue = u_c;
    }

    public clear() {
        this.buffer.fill(0);
        this.snapshotBuffer.fill(0);
        this.head = 0;
        this.lastTriggerTime = 0;
        this.lastValue = 0;
    }

    private checkTrigger(currentTime: number, currentValue: number) {
        // Rising edge detect
        const isRisingEdge = this.lastValue < this.triggerLevel && currentValue >= this.triggerLevel;
        const outOfHoldoff = (currentTime - this.lastTriggerTime) > this.holdoffMs;

        if (isRisingEdge && outOfHoldoff) {
            this.lastTriggerTime = currentTime;
            this.capturePreTrigger(); // Dispatch to UI
        } else if (this.autoMode && (currentTime - this.lastTriggerTime > 50)) {
            // Auto mode: Force draw if pulse is lost
            this.forceDraw(); 
        }
    }

    private capturePreTrigger() {
        if (this.onTrigger) {
            // In a real app, extract an array starting from (head - N) to head
            this.onTrigger(this.buffer);
        }
    }

    private forceDraw() {
        if (this.onTrigger) {
            this.onTrigger(this.buffer);
        }
    }

    public setTriggerLevel(level: number) {
        this.triggerLevel = level;
    }

    /**
     * Gets a chronologically sorted snapshot of the ring buffer without allocating new arrays.
     * @returns A Float32Array view containing [Time, U_in, U_C, I, Time, ...]
     */
    public getSnapshot(itemsToExtract: number = 1000): Float32Array {
        const items = Math.min(this.capacity / this.channels, itemsToExtract);
        const floatCount = items * this.channels;
        
        for (let i = 0; i < items; i++) {
            const idx = (this.head - ((i + 1) * this.channels) + this.capacity) % this.capacity;
            const writeIdx = (items - 1 - i) * this.channels;
            
            this.snapshotBuffer[writeIdx] = this.buffer[idx];           // Time
            this.snapshotBuffer[writeIdx + 1] = this.buffer[idx + 1];   // U_in
            this.snapshotBuffer[writeIdx + 2] = this.buffer[idx + 2];   // U_C
            this.snapshotBuffer[writeIdx + 3] = this.buffer[idx + 3];   // I
        }
        
        return this.snapshotBuffer.subarray(0, floatCount);
    }
}
