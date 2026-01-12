import { useEffect } from 'react';
import { Clock, AlertCircle } from 'lucide-react';

/**
 * Timer component
 * Props:
 *   remainingTime: number – current remaining seconds (managed by parent)
 *   isActive: boolean – whether the timer should run
 *   onTimeUp: () => void – called when time reaches zero
 *   onTick: (newRemaining: number) => void – called each second with updated remaining time
 */
export default function Timer({ remainingTime = 0, isActive, onTimeUp, onTick }) {
    useEffect(() => {
        if (!isActive) return;
        const timer = setInterval(() => {
            onTick((prev) => {
                const next = prev - 1;
                if (next <= 0) {
                    clearInterval(timer);
                    onTimeUp();
                    return 0;
                }
                return next;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [isActive, onTimeUp, onTick]);

    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;
    const isLowTime = remainingTime <= 10;
    const percentage = (remainingTime / (remainingTime || 1)) * 100;

    return (
        <div className={`glass-card rounded-2xl p-4 ${isLowTime ? 'animate-pulse border-2 border-red-500/50' : ''}`}>
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isLowTime ? 'bg-red-500/20' : 'bg-blue-500/20'}`}>
                    {isLowTime ? <AlertCircle className="text-red-500" size={20} /> : <Clock className="text-blue-500" size={20} />}
                </div>
                <div className="flex-1">
                    <div className="text-xs text-slate-400 mb-1">Time Remaining</div>
                    <div className={`text-2xl font-mono font-bold ${isLowTime ? 'text-red-500' : 'text-white'}`}>
                        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                    </div>
                </div>
            </div>
            <div className="mt-3 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                    className={`h-full transition-all duration-1000 ${isLowTime ? 'bg-red-500' : 'bg-gradient-to-r from-blue-500 to-cyan-500'}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

